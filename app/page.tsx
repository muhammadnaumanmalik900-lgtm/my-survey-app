"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getToken } from "@/lib/auth";

interface Question {
  id: number;
  title: string;
  description: string;
}

export default function SurveyPage() {
  const router = useRouter();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<{ [key: number]: string }>({});
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<{ [key: number]: string }>({});
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace('/signup');
    }
    fetch("/api/questions").then((res) => res.json()).then((data) => setQuestions(data)).catch(() => router.replace('/signup'));
  }, [router]);

  const handleChange = (id: number, value: string) => {
    setAnswers({ ...answers, [id]: value });
    // Clear error when user starts typing
    if (errors[id]) {
      setErrors({ ...errors, [id]: "" });
    }
  };

  const validateAnswers = (): boolean => {
    const newErrors: { [key: number]: string } = {};
    let hasErrors = false;

    questions.forEach((question) => {
      const answer = answers[question.id];
      if (!answer || answer.trim() === '') {
        newErrors[question.id] = "This field is required";
        hasErrors = true;
      } else if (answer.trim().length < 3) {
        newErrors[question.id] = "Answer must be at least 3 characters long";
        hasErrors = true;
      }
    });

    setErrors(newErrors);
    return !hasErrors;
  };

  const handleSubmit = async () => {
    if (!validateAnswers()) {
      setMessage("Please fill in all required fields with valid answers.");
      return;
    }

    const token = getToken();
    if (!token) {
      router.replace('/signup');
      return;
    }

    setIsLoading(true);
    setMessage("");

    try {
      const res = await fetch("/api/answers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ answers }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage("Survey submitted successfully!");
        setErrors({});
      } else {
        setMessage(data.error || "Error submitting survey.");
      }
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Survey</h1>
      
      {questions.map((question) => (
        <div key={question.id} className="mb-6">
          <h2 className="text-xl font-semibold mb-2">{question.title}</h2>
          <p className="text-gray-600 mb-3">{question.description}</p>
          <textarea
            className={`border p-3 w-full rounded-md resize-vertical ${
              errors[question.id] ? 'border-red-500 bg-red-50' : 'border-gray-300'
            }`}
            rows={4}
            value={answers[question.id] || ""}
            onChange={(e) => handleChange(question.id, e.target.value)}
            placeholder="Enter your answer here..."
            disabled={isLoading}
          />
          {errors[question.id] && (
            <p className="text-red-500 text-sm mt-1">{errors[question.id]}</p>
          )}
        </div>
      ))}
      
      <button
        className={`px-6 py-3 rounded-md text-white font-medium ${
          isLoading
            ? 'bg-gray-400 cursor-not-allowed'
            : 'bg-blue-500 hover:bg-blue-600'
        }`}
        onClick={handleSubmit}
        disabled={isLoading}
      >
        {isLoading ? 'Submitting...' : 'Submit Survey'}
      </button>
      
      {message && (
        <p className={`mt-4 p-3 rounded-md ${
          message.includes('successfully')
            ? 'text-green-700 bg-green-100 border border-green-300'
            : 'text-red-700 bg-red-100 border border-red-300'
        }`}>
          {message}
        </p>
      )}
      
      <div className="mt-6 pt-4 border-t border-gray-200">
        <p className="text-sm text-gray-500">
          <button
            onClick={() => {
              localStorage.removeItem("token");
              router.replace("/login");
            }}
            className="text-blue-600 underline bg-transparent border-none cursor-pointer"
          >
            Logout
          </button>
        </p>
      </div>
    </div>
  )

}
