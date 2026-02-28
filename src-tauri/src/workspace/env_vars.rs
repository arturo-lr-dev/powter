//! Encrypted environment variable storage using AES-256-GCM.

use crate::storage::DbPool;
use ring::aead::{Aad, LessSafeKey, Nonce, UnboundKey, AES_256_GCM};
use ring::rand::{SecureRandom, SystemRandom};
use rusqlite::params;
use std::collections::HashMap;
use std::path::Path;

/// The encryption key used for env var encryption/decryption.
pub struct EncryptionKey {
    key: LessSafeKey,
}

impl EncryptionKey {
    /// Load or generate an encryption key from the app data directory.
    /// The key is stored in `encryption.key` as 32 raw bytes.
    pub fn load_or_generate(app_data_dir: &Path) -> Result<Self, String> {
        let key_path = app_data_dir.join("encryption.key");

        let key_bytes = if key_path.exists() {
            let bytes = std::fs::read(&key_path).map_err(|e| e.to_string())?;
            if bytes.len() != 32 {
                return Err("Invalid encryption key file size".to_string());
            }
            bytes
        } else {
            let rng = SystemRandom::new();
            let mut key_bytes = vec![0u8; 32];
            rng.fill(&mut key_bytes).map_err(|e| e.to_string())?;
            std::fs::create_dir_all(app_data_dir).map_err(|e| e.to_string())?;
            std::fs::write(&key_path, &key_bytes).map_err(|e| e.to_string())?;
            key_bytes
        };

        let unbound_key = UnboundKey::new(&AES_256_GCM, &key_bytes).map_err(|e| e.to_string())?;
        Ok(Self {
            key: LessSafeKey::new(unbound_key),
        })
    }

    /// Create an encryption key directly from raw bytes (for testing).
    #[cfg(test)]
    pub fn from_bytes(bytes: &[u8]) -> Result<Self, String> {
        let unbound_key = UnboundKey::new(&AES_256_GCM, bytes).map_err(|e| e.to_string())?;
        Ok(Self {
            key: LessSafeKey::new(unbound_key),
        })
    }
}

/// Set (encrypt and store) an environment variable.
pub fn set_env_var(
    pool: &DbPool,
    workspace_id: &str,
    key: &str,
    value: &str,
    enc_key: &EncryptionKey,
) -> Result<(), String> {
    let encrypted = encrypt(value.as_bytes(), enc_key)?;
    let conn = pool.conn();
    conn.execute(
        "INSERT INTO workspace_env_vars (workspace_id, key, encrypted_value) VALUES (?1, ?2, ?3)
         ON CONFLICT(workspace_id, key) DO UPDATE SET encrypted_value = excluded.encrypted_value",
        params![workspace_id, key, encrypted],
    )
    .map_err(|e| e.to_string())?;
    Ok(())
}

/// Get all environment variables for a workspace (decrypted).
pub fn get_env_vars(
    pool: &DbPool,
    workspace_id: &str,
    enc_key: &EncryptionKey,
) -> Result<HashMap<String, String>, String> {
    let conn = pool.conn();
    let mut stmt = conn
        .prepare("SELECT key, encrypted_value FROM workspace_env_vars WHERE workspace_id = ?1")
        .map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map(params![workspace_id], |row| {
            Ok((row.get::<_, String>(0)?, row.get::<_, Vec<u8>>(1)?))
        })
        .map_err(|e| e.to_string())?;

    let mut map = HashMap::new();
    for row in rows {
        let (k, encrypted) = row.map_err(|e| e.to_string())?;
        let decrypted = decrypt(&encrypted, enc_key)?;
        let value = String::from_utf8(decrypted).map_err(|e| e.to_string())?;
        map.insert(k, value);
    }
    Ok(map)
}

/// Delete an environment variable.
pub fn delete_env_var(pool: &DbPool, workspace_id: &str, key: &str) -> Result<(), String> {
    let conn = pool.conn();
    conn.execute(
        "DELETE FROM workspace_env_vars WHERE workspace_id = ?1 AND key = ?2",
        params![workspace_id, key],
    )
    .map_err(|e| e.to_string())?;
    Ok(())
}

/// Encrypt plaintext using AES-256-GCM. Returns nonce (12 bytes) + ciphertext.
fn encrypt(plaintext: &[u8], enc_key: &EncryptionKey) -> Result<Vec<u8>, String> {
    let rng = SystemRandom::new();
    let mut nonce_bytes = [0u8; 12];
    rng.fill(&mut nonce_bytes).map_err(|e| e.to_string())?;
    let nonce = Nonce::assume_unique_for_key(nonce_bytes);

    let mut in_out = plaintext.to_vec();
    enc_key
        .key
        .seal_in_place_append_tag(nonce, Aad::empty(), &mut in_out)
        .map_err(|e| e.to_string())?;

    // Prepend nonce to ciphertext
    let mut result = nonce_bytes.to_vec();
    result.extend(in_out);
    Ok(result)
}

/// Decrypt ciphertext (nonce + encrypted data) using AES-256-GCM.
fn decrypt(data: &[u8], enc_key: &EncryptionKey) -> Result<Vec<u8>, String> {
    if data.len() < 12 {
        return Err("Encrypted data too short".to_string());
    }

    let (nonce_bytes, ciphertext) = data.split_at(12);
    let nonce = Nonce::assume_unique_for_key(
        nonce_bytes
            .try_into()
            .map_err(|_| "Invalid nonce".to_string())?,
    );

    let mut in_out = ciphertext.to_vec();
    let plaintext = enc_key
        .key
        .open_in_place(nonce, Aad::empty(), &mut in_out)
        .map_err(|e| e.to_string())?;

    Ok(plaintext.to_vec())
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::models::Workspace;
    use crate::storage::{test_pool, workspace_repo};

    fn test_key() -> EncryptionKey {
        EncryptionKey::from_bytes(&[0x42u8; 32]).unwrap()
    }

    fn setup_workspace(pool: &DbPool) -> String {
        let ws = Workspace {
            id: "ws-env".to_string(),
            name: "Test".to_string(),
            icon: None,
            root_directory: "/tmp".to_string(),
            created_at: 1000,
            updated_at: 1000,
            last_opened_at: None,
            sort_order: None,
        };
        workspace_repo::create(pool, &ws).unwrap();
        ws.id
    }

    #[test]
    fn test_encrypt_decrypt_roundtrip() {
        let key = test_key();
        let plaintext = b"super secret value";
        let encrypted = encrypt(plaintext, &key).unwrap();
        let decrypted = decrypt(&encrypted, &key).unwrap();
        assert_eq!(decrypted, plaintext);
    }

    #[test]
    fn test_set_and_get_env_vars() {
        let pool = test_pool();
        let ws_id = setup_workspace(&pool);
        let key = test_key();

        set_env_var(&pool, &ws_id, "API_KEY", "sk-12345", &key).unwrap();
        set_env_var(&pool, &ws_id, "SECRET", "my-secret", &key).unwrap();

        let vars = get_env_vars(&pool, &ws_id, &key).unwrap();
        assert_eq!(vars.get("API_KEY"), Some(&"sk-12345".to_string()));
        assert_eq!(vars.get("SECRET"), Some(&"my-secret".to_string()));
    }

    #[test]
    fn test_upsert_env_var() {
        let pool = test_pool();
        let ws_id = setup_workspace(&pool);
        let key = test_key();

        set_env_var(&pool, &ws_id, "KEY", "old", &key).unwrap();
        set_env_var(&pool, &ws_id, "KEY", "new", &key).unwrap();

        let vars = get_env_vars(&pool, &ws_id, &key).unwrap();
        assert_eq!(vars.get("KEY"), Some(&"new".to_string()));
    }

    #[test]
    fn test_delete_env_var() {
        let pool = test_pool();
        let ws_id = setup_workspace(&pool);
        let key = test_key();

        set_env_var(&pool, &ws_id, "KEY", "val", &key).unwrap();
        delete_env_var(&pool, &ws_id, "KEY").unwrap();

        let vars = get_env_vars(&pool, &ws_id, &key).unwrap();
        assert!(vars.is_empty());
    }

    #[test]
    fn test_load_or_generate_key() {
        let dir = std::env::temp_dir().join("test_enc_key");
        let _ = std::fs::remove_dir_all(&dir);

        // First call generates key
        let key1 = EncryptionKey::load_or_generate(&dir).unwrap();
        assert!(dir.join("encryption.key").exists());

        // Second call loads existing key — encrypt/decrypt should be compatible
        let _key2 = EncryptionKey::load_or_generate(&dir).unwrap();

        // Verify roundtrip with generated key
        let encrypted = encrypt(b"test", &key1).unwrap();
        let key_reloaded = EncryptionKey::load_or_generate(&dir).unwrap();
        let decrypted = decrypt(&encrypted, &key_reloaded).unwrap();
        assert_eq!(decrypted, b"test");

        let _ = std::fs::remove_dir_all(&dir);
    }
}
