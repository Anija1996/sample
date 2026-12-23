
function TaskComments({
  comments,
  commentText,
  setCommentText,
  editingId,
  setEditingId,
  editText,
  setEditText,
  loading,
  saving,
  error,
  isAdmin,
  isCommentOwner,
  onAdd,
  onEdit,
  onDelete
}) {
  if (loading) {
    return <p className="text-muted">Loading comments...</p>;
  }

  const handleAdd = (event) => {
    setCommentText(commentText.trim());
    onAdd(event);
  };

  const handleEdit = (commentId) => {
    setEditText(editText.trim());
    onEdit(commentId);
  };

  return (
    <div className="card p-3 mt-4">
      <h5 className="mb-3">Task Comments</h5>

      {error && <div className="alert alert-danger">{error}</div>}

      {!isAdmin && (
        <form onSubmit={handleAdd} className="mb-4">
          <textarea
            className="form-control mb-2"
            rows="3"
            placeholder="Write a comment..."
            value={commentText}
            onChange={(event) => setCommentText(event.target.value)}
            required
          />

          <button
            type="submit"
            className="btn btn-primary"
            disabled={saving || !commentText.trim()}
          >
            {saving ? "Submitting..." : "Add Comment"}
          </button>
        </form>
      )}

      {comments.length === 0 ? (
        <p className="text-muted mb-0">No comments yet.</p>
      ) : (
        comments.map((comment) => (
          <div key={comment._id} className="border-bottom py-3">
            <div className="d-flex justify-content-between flex-wrap gap-2">
              <strong>{comment.userId?.name || "User"}</strong>

              <small className="text-muted">
                {new Date(comment.createdAt).toLocaleString("en-IN")}
              </small>
            </div>

            {editingId === comment._id ? (
              <div className="mt-2">
                <textarea
                  className="form-control mb-2"
                  rows="3"
                  value={editText}
                  onChange={(event) => setEditText(event.target.value)}
                />

                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={() => handleEdit(comment._id)}
                    disabled={saving || !editText.trim()}
                  >
                    Save
                  </button>

                  <button
                    type="button"
                    className="btn btn-sm btn-secondary"
                    onClick={() => {
                      setEditingId(null);
                      setEditText("");
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p className="mt-2 mb-2">{comment.comment}</p>

                {!isAdmin && isCommentOwner(comment) && (
                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-info"
                      onClick={() => {
                        setEditingId(comment._id);
                        setEditText(comment.comment);
                      }}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => onDelete(comment._id)}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        ))
      )}
    </div>
  );
}

export default TaskComments;
