import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getIssue, updateIssue, deleteIssue } from '../api/issues';
import { getComments, createComment, deleteComment } from '../api/comments';
import { getUsers } from '../api/users';
import { useAuth } from '../App';
import type { Issue, Comment, User, IssueStatus, IssueType, IssuePriority } from '../types';
import { ArrowLeft, Trash2, Send, Bug, CheckSquare, Lightbulb, HelpCircle } from 'lucide-react';

const statusColors: Record<IssueStatus, string> = {
  open: 'bg-blue-100 text-blue-800',
  in_progress: 'bg-yellow-100 text-yellow-800',
  resolved: 'bg-green-100 text-green-800',
  closed: 'bg-gray-100 text-gray-800',
};

const priorityColors: Record<IssuePriority, string> = {
  low: 'bg-gray-100 text-gray-800',
  medium: 'bg-blue-100 text-blue-800',
  high: 'bg-orange-100 text-orange-800',
  critical: 'bg-red-100 text-red-800',
};

const typeIcons: Record<IssueType, React.ReactNode> = {
  bug: <Bug className="h-5 w-5 text-red-500" />,
  task: <CheckSquare className="h-5 w-5 text-blue-500" />,
  feature: <Lightbulb className="h-5 w-5 text-yellow-500" />,
  request: <HelpCircle className="h-5 w-5 text-purple-500" />,
};

export default function IssueDetail() {
  const { issueId } = useParams<{ issueId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [issue, setIssue] = useState<Issue | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (issueId) {
      loadData();
    }
  }, [issueId]);

  const loadData = async () => {
    try {
      const [issueData, commentsData, usersData] = await Promise.all([
        getIssue(Number(issueId)),
        getComments(Number(issueId)),
        getUsers(),
      ]);
      setIssue(issueData);
      setComments(commentsData);
      setUsers(usersData);
    } catch (err) {
      console.error('Failed to load data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (field: string, value: string | number | null) => {
    if (!issue) return;
    setUpdating(true);

    try {
      const updated = await updateIssue(issue.id, { [field]: value });
      setIssue(updated);
    } catch (err) {
      console.error('Failed to update issue:', err);
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!issue || !confirm('Are you sure you want to delete this issue?')) return;

    try {
      await deleteIssue(issue.id);
      navigate(`/projects/${issue.project_id}`);
    } catch (err) {
      console.error('Failed to delete issue:', err);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setSubmittingComment(true);
    try {
      await createComment(Number(issueId), newComment);
      setNewComment('');
      loadData();
    } catch (err) {
      console.error('Failed to add comment:', err);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentId: number) => {
    if (!confirm('Are you sure you want to delete this comment?')) return;

    try {
      await deleteComment(commentId);
      loadData();
    } catch (err) {
      console.error('Failed to delete comment:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!issue) {
    return <div className="text-center py-12 text-gray-500">Issue not found</div>;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Link
        to={`/projects/${issue.project_id}`}
        className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Project
      </Link>

      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            {typeIcons[issue.issue_type]}
            <h1 className="text-xl font-bold text-gray-900">{issue.title}</h1>
          </div>
          <button
            onClick={handleDelete}
            className="p-2 text-gray-400 hover:text-red-600"
          >
            <Trash2 className="h-5 w-5" />
          </button>
        </div>

        {issue.description && (
          <p className="text-gray-600 mb-6 whitespace-pre-wrap">{issue.description}</p>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Status</label>
            <select
              value={issue.status}
              onChange={(e) => handleUpdate('status', e.target.value)}
              disabled={updating}
              className={`w-full px-2 py-1 text-sm font-medium rounded border-0 ${statusColors[issue.status]}`}
            >
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Priority</label>
            <select
              value={issue.priority}
              onChange={(e) => handleUpdate('priority', e.target.value)}
              disabled={updating}
              className={`w-full px-2 py-1 text-sm font-medium rounded border-0 capitalize ${priorityColors[issue.priority]}`}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Type</label>
            <select
              value={issue.issue_type}
              onChange={(e) => handleUpdate('issue_type', e.target.value)}
              disabled={updating}
              className="w-full px-2 py-1 text-sm border border-gray-300 rounded"
            >
              <option value="task">Task</option>
              <option value="bug">Bug</option>
              <option value="feature">Feature</option>
              <option value="request">Request</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Assignee</label>
            <select
              value={issue.assignee_id || ''}
              onChange={(e) => handleUpdate('assignee_id', e.target.value ? Number(e.target.value) : null)}
              disabled={updating}
              className="w-full px-2 py-1 text-sm border border-gray-300 rounded"
            >
              <option value="">Unassigned</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.username}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-gray-200 text-xs text-gray-500">
          Created by {issue.creator.username} on {new Date(issue.created_at).toLocaleString()}
          {issue.updated_at && (
            <span> | Updated on {new Date(issue.updated_at).toLocaleString()}</span>
          )}
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Comments ({comments.length})</h2>

        {comments.length === 0 ? (
          <p className="text-gray-500 text-sm mb-4">No comments yet.</p>
        ) : (
          <div className="space-y-4 mb-6">
            {comments.map((comment) => (
              <div key={comment.id} className="flex gap-3">
                <div className="flex-shrink-0 w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-sm font-medium text-gray-600">
                  {comment.author.username.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm text-gray-900">{comment.author.username}</span>
                    <span className="text-xs text-gray-500">
                      {new Date(comment.created_at).toLocaleString()}
                    </span>
                    {comment.author_id === user?.id && (
                      <button
                        onClick={() => handleDeleteComment(comment.id)}
                        className="text-gray-400 hover:text-red-600"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-gray-600 whitespace-pre-wrap">{comment.content}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleAddComment} className="flex gap-2">
          <input
            type="text"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Add a comment..."
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
          <button
            type="submit"
            disabled={submittingComment || !newComment.trim()}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
          >
            <Send className="h-4 w-4" />
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
