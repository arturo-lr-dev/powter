//! Shared IPC error type that serializes to the frontend as `{ code, message }`.

use serde::Serialize;

/// Error type for all IPC commands.
#[derive(Debug, thiserror::Error)]
pub enum IpcError {
    /// Database-level error.
    #[error("Database error: {0}")]
    Database(String),
    /// Requested entity not found.
    #[error("Not found: {0}")]
    NotFound(String),
    /// Input validation error.
    #[error("Validation error: {0}")]
    Validation(String),
    /// Filesystem I/O error.
    #[error("IO error: {0}")]
    Io(String),
    /// Git operation error.
    #[error("Git error: {0}")]
    Git(String),
    /// Encryption/decryption error.
    #[error("Encryption error: {0}")]
    Encryption(String),
}

impl Serialize for IpcError {
    fn serialize<S>(&self, serializer: S) -> Result<S::Ok, S::Error>
    where
        S: serde::Serializer,
    {
        use serde::ser::SerializeStruct;
        let mut state = serializer.serialize_struct("IpcError", 2)?;
        let code = match self {
            IpcError::Database(_) => "DATABASE",
            IpcError::NotFound(_) => "NOT_FOUND",
            IpcError::Validation(_) => "VALIDATION",
            IpcError::Io(_) => "IO",
            IpcError::Git(_) => "GIT",
            IpcError::Encryption(_) => "ENCRYPTION",
        };
        state.serialize_field("code", code)?;
        state.serialize_field("message", &self.to_string())?;
        state.end()
    }
}

impl From<rusqlite::Error> for IpcError {
    fn from(e: rusqlite::Error) -> Self {
        match e {
            rusqlite::Error::QueryReturnedNoRows => {
                IpcError::NotFound("Record not found".to_string())
            }
            _ => IpcError::Database(e.to_string()),
        }
    }
}

impl From<std::io::Error> for IpcError {
    fn from(e: std::io::Error) -> Self {
        IpcError::Io(e.to_string())
    }
}

impl From<git2::Error> for IpcError {
    fn from(e: git2::Error) -> Self {
        IpcError::Git(e.to_string())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_ipc_error_serializes_as_code_message() {
        let err = IpcError::NotFound("workspace xyz".to_string());
        let json = serde_json::to_string(&err).unwrap();
        let parsed: serde_json::Value = serde_json::from_str(&json).unwrap();
        assert_eq!(parsed["code"], "NOT_FOUND");
        assert!(parsed["message"]
            .as_str()
            .unwrap()
            .contains("workspace xyz"));
    }

    #[test]
    fn test_from_rusqlite_not_found() {
        let err: IpcError = rusqlite::Error::QueryReturnedNoRows.into();
        matches!(err, IpcError::NotFound(_));
    }
}
