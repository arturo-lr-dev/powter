//! Extract Git repository information from a workspace directory.

use crate::models::GitInfo;
use std::path::Path;

/// Get Git information for a workspace root directory.
/// Returns branch name, dirty status, and remote URL if available.
pub fn get_git_info(workspace_root: &Path) -> Result<GitInfo, git2::Error> {
    let repo = git2::Repository::discover(workspace_root)?;

    let branch = repo
        .head()
        .ok()
        .and_then(|head| head.shorthand().map(|s| s.to_string()));

    let is_dirty = {
        let mut opts = git2::StatusOptions::new();
        opts.include_untracked(true).recurse_untracked_dirs(false);
        let statuses = repo.statuses(Some(&mut opts))?;
        !statuses.is_empty()
    };

    let remote = repo
        .find_remote("origin")
        .ok()
        .and_then(|r| r.url().map(|s| s.to_string()));

    Ok(GitInfo {
        branch,
        is_dirty,
        remote,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_get_git_info_non_repo() {
        let dir = std::env::temp_dir().join("test_git_non_repo");
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();
        let result = get_git_info(&dir);
        assert!(result.is_err());
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn test_get_git_info_with_repo() {
        let dir = std::env::temp_dir().join("test_git_repo");
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();

        // Init a repo with an initial commit so HEAD exists
        let repo = git2::Repository::init(&dir).unwrap();
        let sig = git2::Signature::now("Test", "test@test.com").unwrap();
        let tree_id = {
            let mut index = repo.index().unwrap();
            index.write_tree().unwrap()
        };
        let tree = repo.find_tree(tree_id).unwrap();
        repo.commit(Some("HEAD"), &sig, &sig, "init", &tree, &[])
            .unwrap();

        let info = get_git_info(&dir).unwrap();
        assert!(info.branch.is_some());
        assert!(!info.is_dirty);
        assert!(info.remote.is_none());

        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn test_get_git_info_dirty_repo() {
        let dir = std::env::temp_dir().join("test_git_dirty");
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();

        let repo = git2::Repository::init(&dir).unwrap();
        let sig = git2::Signature::now("Test", "test@test.com").unwrap();
        let tree_id = repo.index().unwrap().write_tree().unwrap();
        let tree = repo.find_tree(tree_id).unwrap();
        repo.commit(Some("HEAD"), &sig, &sig, "init", &tree, &[])
            .unwrap();

        // Create an untracked file to make repo dirty
        std::fs::write(dir.join("dirty.txt"), "dirty").unwrap();

        let info = get_git_info(&dir).unwrap();
        assert!(info.is_dirty);

        let _ = std::fs::remove_dir_all(&dir);
    }
}
