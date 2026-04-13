import React, { useState, useEffect } from 'react';
import { submitFeedback, getFeedbacks } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { MessageSquare, Send, CheckCircle2 } from 'lucide-react';

export default function Feedback() {
  const { role } = useAuth();
  const [teacherName, setTeacherName] = useState('');
  const [feedbackText, setFeedbackText] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [adminFeedbacks, setAdminFeedbacks] = useState([]);

  // For Admin view
  useEffect(() => {
    if (role === 'admin') {
      const fetchFeedback = async () => {
        try {
          const res = await getFeedbacks();
          setAdminFeedbacks(res.data);
        } catch (e) {
          console.error("Failed to fetch feedbacks", e);
        }
      };
      fetchFeedback();
    }
  }, [role]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await submitFeedback({
        teacher_name: teacherName,
        feedback_text: feedbackText,
        image_url: imageUrl || undefined
      });
      setSubmitted(true);
      setTeacherName('');
      setFeedbackText('');
      setImageUrl('');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (role === 'admin') {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 font-serif">University Feedback Logs</h2>
          <p className="text-slate-500">Review all standardized feedback submitted by students.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {adminFeedbacks.map((fb) => (
            <div key={fb.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-semibold text-slate-800">{fb.teacher_name}</h3>
                  <p className="text-xs text-slate-500">Student ID: {fb.student_id}</p>
                </div>
                <span className="text-xs text-slate-400">
                  {new Date(fb.timestamp).toLocaleDateString()}
                </span>
              </div>
              <p className="text-sm text-slate-600 flex-grow bg-slate-50 p-3 rounded-lg border border-slate-100 block">
                "{fb.feedback_text}"
              </p>
              {fb.image_url && (
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <a href={fb.image_url} target="_blank" rel="noreferrer" className="text-sm text-blue-600 hover:underline">
                    View Attached Proof
                  </a>
                </div>
              )}
            </div>
          ))}
          {adminFeedbacks.length === 0 && (
            <div className="col-span-full py-12 text-center text-slate-500">
              No feedback collected yet.
            </div>
          )}
        </div>
      </div>
    );
  }

  // Student View
  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 font-serif flex items-center gap-2">
          <MessageSquare className="w-6 h-6 text-blue-600" />
          Academic Feedback
        </h2>
        <p className="text-slate-500 mt-1">Submit your constructive feedback regarding courses or faculty.</p>
      </div>

      {submitted ? (
        <div className="bg-green-50 text-green-800 p-8 rounded-xl border border-green-100 flex flex-col items-center text-center">
          <CheckCircle2 className="w-16 h-16 text-green-500 mb-4" />
          <h3 className="text-xl font-semibold mb-2">Thank You!</h3>
          <p className="text-green-700">Your feedback has been securely submitted to the administration.</p>
          <button 
            onClick={() => setSubmitted(false)}
            className="mt-6 px-4 py-2 bg-white text-green-700 border border-green-200 rounded-lg hover:bg-green-50 transition-colors font-medium text-sm"
          >
            Submit Another
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Faculty / Course Reference
            </label>
            <select
              required
              value={teacherName}
              onChange={(e) => setTeacherName(e.target.value)}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-slate-50 text-sm"
            >
              <option value="">Select Faculty...</option>
              <option value="Dr. Alan Turing">Dr. Alan Turing</option>
              <option value="Prof. Ada Lovelace">Prof. Ada Lovelace</option>
              <option value="Dr. Grace Hopper">Dr. Grace Hopper</option>
              <option value="Prof. John von Neumann">Prof. John von Neumann</option>
            </select>
          </div>

          <div>
             <label className="block text-sm font-medium text-slate-700 mb-2">
              Detailed Feedback
            </label>
            <textarea
              required
              rows={5}
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-slate-50 text-sm resize-none"
              placeholder="Please provide specific, constructive details..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Supporting Image URL (Optional)
            </label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-slate-50 text-sm"
              placeholder="https://..."
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 focus:ring-4 focus:ring-blue-500/20 disabled:opacity-50 transition-all font-serif"
          >
            {loading ? 'Submitting...' : (
              <>
                Submit Report <Send className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
