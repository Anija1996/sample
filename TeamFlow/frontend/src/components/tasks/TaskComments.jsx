
import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { formatDateTime } from "../../utils/dateUtils";
import { getId } from "../../utils/helpers";

function TaskComments({
  task,
  comments = [],
  canComment = false,
  onAdd,
  onEdit,
  onDelete,
  onClose,
}) {
  const { user } = useAuth();

  const [comment, setComment] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submitComment = async (event) => {
    event.preventDefault();

    if (!canComment || !onAdd) return;

    if (!comment.trim()) {
      setError("Please enter a comment.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await onAdd({
        taskId: getId(task),
        comment: comment.trim(),
      });

      setComment("");
    } catch (err) {
      setError(err.message || "Unable to add comment.");
    } finally {
      setLoading(false);
    }
  };

  const saveEdit = async (commentItem) => {
    if (!canComment || !onEdit) return;

    const author = commentItem.userId || commentItem.user;
    const authorId = getId(author);

    if (String(authorId) !== String(getId(user))) return;

    if (!editingText.trim()) {
      setError("Comment cannot be empty.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await onEdit(
        getId(commentItem),
        { comment: editingText.trim() },
        getId(task)
      );

      setEditingId(null);
      setEditingText("");
    } catch (err) {
      setError(err.message || "Unable to update comment.");
    } finally {
      setLoading(false);
    }
  };

  const removeComment = async (commentItem) => {
    if (!canComment || !onDelete) return;

    const author = commentItem.userId || commentItem.user;
    const authorId = getId(author);

    if (String(authorId) !== String(getId(user))) return;

    setLoading(true);
    setError("");

    try {
      await onDelete(getId(commentItem), getId(task));
    } catch (err) {
      setError(err.message || "Unable to delete comment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="task-comments">
      <div className="section-heading">
        <div>
          <h2>Comments</h2>
          <p>{task?.title || "Task"}</p>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={onClose}
        >
          Close
        </button>
      </div>

      {canComment && (
        <form className="form-stack" onSubmit={submitComment}>
          <label htmlFor="task-comment">Add a comment</label>

          <textarea
            id="task-comment"
            className="form-control"
            rows="3"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="Write your comment..."
          />

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading || !comment.trim()}
          >
            Add Comment
          </button>
        </form>
      )}

      {error && <p className="form-error">{error}</p>}

      <div className="comment-list">
        {comments.length === 0 ? (
          <p className="muted-text">No comments yet.</p>
        ) : (
          comments.map((item) => {
            const author = item.userId || item.user;
            const authorId = getId(author);
            const isAuthor =
              String(authorId) === String(getId(user));

            return (
              <article className="comment-item" key={getId(item)}>
                <div className="comment-heading">
                  <strong>{author?.name || "User"}</strong>
                  <span>{formatDateTime(item.createdAt)}</span>
                </div>

                {editingId === getId(item) ? (
                  <div className="form-stack">
                    <textarea
                      className="form-control"
                      rows="3"
                      value={editingText}
                      onChange={(event) =>
                        setEditingText(event.target.value)
                      }
                    />

                    <div className="table-actions">
                      <button
                        type="button"
                        className="btn btn-small btn-primary"
                        onClick={() => saveEdit(item)}
                        disabled={loading}
                      >
                        Save
                      </button>

                      <button
                        type="button"
                        className="btn btn-small btn-secondary"
                        onClick={() => {
                          setEditingId(null);
                          setEditingText("");
                        }}
                        disabled={loading}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <p>{item.comment}</p>
                )}

                {canComment && isAuthor && editingId !== getId(item) && (
                  <div className="table-actions">
                    <button
                      type="button"
                      className="btn btn-small btn-secondary"
                      onClick={() => {
                        setEditingId(getId(item));
                        setEditingText(item.comment || "");
                      }}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="btn btn-small btn-danger"
                      onClick={() => removeComment(item)}
                      disabled={loading}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}

export default TaskComments;
