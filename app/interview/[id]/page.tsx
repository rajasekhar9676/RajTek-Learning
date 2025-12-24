"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createSupabaseClient } from "@/lib/supabase/client";
import { InterviewQuestion } from "@/types/database";
import { Code, Building2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function InterviewQuestionPage() {
  const params = useParams();
  const questionId = params.id as string;
  const [question, setQuestion] = useState<InterviewQuestion | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAnswer, setShowAnswer] = useState(false);
  const supabase = createSupabaseClient();

  useEffect(() => {
    async function loadQuestion() {
      const { data, error } = await supabase
        .from("interview_questions")
        .select("*")
        .eq("id", questionId)
        .single();

      if (error) {
        console.error("Error loading question:", error);
      } else if (data) {
        setQuestion(data as InterviewQuestion);
        
        // Increment view count
        await supabase
          .from("interview_questions")
          .update({ views: (data.views || 0) + 1 })
          .eq("id", questionId);
      }
      setLoading(false);
    }

    loadQuestion();
  }, [questionId, supabase]);

  if (loading) {
    return <div className="container mx-auto px-4 py-8">Loading...</div>;
  }

  if (!question) {
    return <div className="container mx-auto px-4 py-8">Question not found</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <CardTitle className="text-2xl mb-2">{question.title}</CardTitle>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className={`px-2 py-1 rounded-full ${
                  question.difficulty === "easy"
                    ? "bg-green-100 text-green-800"
                    : question.difficulty === "medium"
                    ? "bg-yellow-100 text-yellow-800"
                    : "bg-red-100 text-red-800"
                }`}>
                  {question.difficulty}
                </span>
                <span>{question.category}</span>
                {question.technology && (
                  <span className="flex items-center gap-1">
                    <Code className="h-4 w-4" />
                    {question.technology}
                  </span>
                )}
                {question.company && (
                  <span className="flex items-center gap-1">
                    <Building2 className="h-4 w-4" />
                    {question.company}
                  </span>
                )}
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="font-semibold mb-2">Question</h3>
            <div className="prose dark:prose-invert">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {question.question}
              </ReactMarkdown>
            </div>
          </div>

          {showAnswer && question.answer && (
            <div>
              <h3 className="font-semibold mb-2">Answer</h3>
              <div className="prose dark:prose-invert">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {question.answer}
                </ReactMarkdown>
              </div>
            </div>
          )}

          {question.code_example && (
            <div>
              <h3 className="font-semibold mb-2">Code Example</h3>
              <pre className="bg-muted p-4 rounded-lg overflow-x-auto">
                <code>{question.code_example}</code>
              </pre>
            </div>
          )}

          {!showAnswer && (
            <button
              onClick={() => setShowAnswer(true)}
              className="w-full py-2 px-4 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
            >
              Show Answer
            </button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}



