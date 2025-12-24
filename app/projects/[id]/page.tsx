"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createSupabaseClient } from "@/lib/supabase/client";
import { Project, ProjectSubmission } from "@/types/database";
import { Code, Clock, CheckCircle } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;
  const [project, setProject] = useState<Project | null>(null);
  const [submission, setSubmission] = useState<ProjectSubmission | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submissionUrl, setSubmissionUrl] = useState("");
  const [codeUrl, setCodeUrl] = useState("");
  const supabase = createSupabaseClient();

  useEffect(() => {
    async function loadProject() {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { data: projectData } = await supabase
        .from("projects")
        .select(`
          *,
          course:courses(*)
        `)
        .eq("id", projectId)
        .single();

      if (projectData) {
        setProject(projectData as any);
      }

      if (user) {
        const { data: submissionData } = await supabase
          .from("project_submissions")
          .select("*")
          .eq("project_id", projectId)
          .eq("user_id", user.id)
          .single();

        if (submissionData) {
          setSubmission(submissionData as ProjectSubmission);
          setSubmissionUrl(submissionData.submission_url || "");
          setCodeUrl(submissionData.code_url || "");
        }
      }

      setLoading(false);
    }

    loadProject();
  }, [projectId, supabase]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      router.push("/login");
      return;
    }

    const submissionData = {
      project_id: projectId,
      user_id: user.id,
      submission_url: submissionUrl,
      code_url: codeUrl,
      status: "submitted" as const,
    };

    if (submission) {
      const { error } = await supabase
        .from("project_submissions")
        .update(submissionData)
        .eq("id", submission.id);
      
      if (error) {
        console.error("Error updating submission:", error);
      } else {
        router.refresh();
      }
    } else {
      const { error } = await supabase
        .from("project_submissions")
        .insert(submissionData);
      
      if (error) {
        console.error("Error submitting project:", error);
      } else {
        router.refresh();
      }
    }

    setSubmitting(false);
  };

  if (loading) {
    return <div className="container mx-auto px-4 py-8">Loading...</div>;
  }

  if (!project) {
    return <div className="container mx-auto px-4 py-8">Project not found</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-2xl">{project.title}</CardTitle>
          <CardDescription>{project.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm mb-4">
            <div className="flex items-center gap-4">
              <span className={`px-2 py-1 rounded-full ${
                project.difficulty === "beginner"
                  ? "bg-green-100 text-green-800"
                  : project.difficulty === "intermediate"
                  ? "bg-yellow-100 text-yellow-800"
                  : "bg-red-100 text-red-800"
              }`}>
                {project.difficulty}
              </span>
              {project.estimated_hours && (
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span>{project.estimated_hours} hours</span>
                </div>
              )}
            </div>
          </div>
          {project.requirements && (
            <div>
              <h3 className="font-semibold mb-2">Requirements</h3>
              <div className="prose dark:prose-invert">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {project.requirements}
                </ReactMarkdown>
              </div>
            </div>
          )}
          {project.starter_code_url && (
            <div className="mt-4">
              <Button asChild variant="outline">
                <a href={project.starter_code_url} target="_blank" rel="noopener noreferrer">
                  <Code className="h-4 w-4 mr-2" />
                  Download Starter Code
                </a>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Submit Project</CardTitle>
          <CardDescription>
            {submission ? "Update your submission" : "Submit your completed project"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {submission && submission.status !== "submitted" && (
            <div className="mb-4 p-4 bg-muted rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="h-5 w-5 text-primary" />
                <span className="font-semibold">Status: {submission.status}</span>
              </div>
              {submission.feedback && (
                <div className="mt-2">
                  <p className="font-semibold mb-1">Feedback:</p>
                  <p className="text-sm text-muted-foreground">{submission.feedback}</p>
                </div>
              )}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="submissionUrl">Deployed URL (if applicable)</Label>
              <Input
                id="submissionUrl"
                type="url"
                placeholder="https://your-project.vercel.app"
                value={submissionUrl}
                onChange={(e) => setSubmissionUrl(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="codeUrl">Code Repository URL (GitHub, GitLab, etc.)</Label>
              <Input
                id="codeUrl"
                type="url"
                placeholder="https://github.com/username/project"
                value={codeUrl}
                onChange={(e) => setCodeUrl(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? "Submitting..." : submission ? "Update Submission" : "Submit Project"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}



