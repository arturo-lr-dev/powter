//! Read and write CLAUDE.md files from workspace directories.

use std::path::Path;

/// Read the CLAUDE.md file from a workspace root.
/// Checks `.claude/CLAUDE.md` first, then `CLAUDE.md` in the root.
pub fn read_claude_md(workspace_root: &Path) -> Result<Option<String>, std::io::Error> {
    let dotclaude_path = workspace_root.join(".claude").join("CLAUDE.md");
    if dotclaude_path.exists() {
        return Ok(Some(std::fs::read_to_string(dotclaude_path)?));
    }

    let root_path = workspace_root.join("CLAUDE.md");
    if root_path.exists() {
        return Ok(Some(std::fs::read_to_string(root_path)?));
    }

    Ok(None)
}

/// Write content to CLAUDE.md in the workspace root directory.
pub fn write_claude_md(workspace_root: &Path, content: &str) -> Result<(), std::io::Error> {
    let path = workspace_root.join("CLAUDE.md");
    std::fs::write(path, content)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_read_claude_md_not_found() {
        let dir = std::env::temp_dir().join("test_claude_md_none");
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();
        let result = read_claude_md(&dir).unwrap();
        assert!(result.is_none());
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn test_write_and_read_claude_md() {
        let dir = std::env::temp_dir().join("test_claude_md_rw");
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();
        write_claude_md(&dir, "# Test Content").unwrap();
        let content = read_claude_md(&dir).unwrap();
        assert_eq!(content, Some("# Test Content".to_string()));
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn test_read_dotclaude_path_takes_priority() {
        let dir = std::env::temp_dir().join("test_claude_md_prio");
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(dir.join(".claude")).unwrap();
        std::fs::write(dir.join("CLAUDE.md"), "root").unwrap();
        std::fs::write(dir.join(".claude").join("CLAUDE.md"), "dotclaude").unwrap();
        let content = read_claude_md(&dir).unwrap();
        assert_eq!(content, Some("dotclaude".to_string()));
        let _ = std::fs::remove_dir_all(&dir);
    }
}
