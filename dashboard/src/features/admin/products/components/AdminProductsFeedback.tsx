interface AdminProductsFeedbackProps {
  feedback: { type: "success" | "error"; text: string } | null;
}

function AdminProductsFeedback({ feedback }: AdminProductsFeedbackProps) {
  if (!feedback) return null;

  return (
    <div
      className={`mb-4 rounded-xl border px-4 py-3 text-sm ${
        feedback.type === "success"
          ? "border-emerald-300 bg-emerald-50 text-emerald-700"
          : "border-rose-300 bg-rose-50 text-rose-700"
      }`}
    >
      {feedback.text}
    </div>
  );
}

export default AdminProductsFeedback;
