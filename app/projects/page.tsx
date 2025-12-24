"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createSupabaseClient } from "@/lib/supabase/client";
import { Project } from "@/types/database";
import { Code, Clock, CheckCircle } from "lucide-react";
import Link from "next/link";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createSupabaseClient();

  useEffect(() => {
    async function loadProjects() {
      const { data, error } = await supabase
        .from("projects")
        .select(`
          *,
          course:courses(*)
        `)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error loading projects:", error);
      } else if (data) {
        setProjects(data as any);
      }
      setLoading(false);
    }

    loadProjects();
  }, [supabase]);

  if (loading) {
    return <div className="container mx-auto px-4 py-8">Loading...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">Projects & Assignments</h1>
        <p className="text-muted-foreground">
          Build real-world projects and get feedback from industry developers
        </p>
      </div>

      {projects.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No projects available yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project: any) => (
            <Card key={project.id}>
              <CardHeader>
                <CardTitle>{project.title}</CardTitle>
                <CardDescription className="line-clamp-2">
                  {project.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2 text-sm">
                  {project.course && (
                    <div>
                      <span className="text-muted-foreground">Course: </span>
                      <Link
                        href={`/courses/${project.course.id}`}
                        className="text-primary hover:underline"
                      >
                        {project.course.title}
                      </Link>
                    </div>
                  )}
                  <div className="flex items-center gap-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${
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
                <Button asChild className="w-full">
                  <Link href={`/projects/${project.id}`}>
                    <Code className="h-4 w-4 mr-2" />
                    View Project
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}



