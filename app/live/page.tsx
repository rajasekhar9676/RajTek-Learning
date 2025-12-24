"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createSupabaseClient } from "@/lib/supabase/client";
import { LiveSession } from "@/types/database";
import { Calendar, Clock, Users, Video } from "lucide-react";
import { formatDate } from "@/lib/utils";
import Link from "next/link";

export default function LiveSessionsPage() {
  const [sessions, setSessions] = useState<LiveSession[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createSupabaseClient();

  useEffect(() => {
    async function loadSessions() {
      const { data, error } = await supabase
        .from("live_sessions")
        .select(`
          *,
          course:courses(*),
          instructor:user_profiles!live_sessions_instructor_id_fkey(*)
        `)
        .in("status", ["scheduled", "live"])
        .order("scheduled_at", { ascending: true });

      if (error) {
        console.error("Error loading sessions:", error);
      } else if (data) {
        setSessions(data as any);
      }
      setLoading(false);
    }

    loadSessions();
  }, [supabase]);

  if (loading) {
    return <div className="container mx-auto px-4 py-8">Loading...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">Live Sessions</h1>
        <p className="text-muted-foreground">
          Join interactive live coding sessions with industry developers
        </p>
      </div>

      {sessions.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No upcoming live sessions scheduled.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {sessions.map((session: any) => (
            <Card key={session.id}>
              <CardHeader>
                <CardTitle>{session.title}</CardTitle>
                <CardDescription>{session.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    {formatDate(session.scheduled_at)}
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    {new Date(session.scheduled_at).toLocaleTimeString("en-US", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                  {session.duration_minutes && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      {session.duration_minutes} minutes
                    </div>
                  )}
                  {session.course && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Course: </span>
                      <Link
                        href={`/courses/${session.course.id}`}
                        className="text-primary hover:underline"
                      >
                        {session.course.title}
                      </Link>
                    </div>
                  )}
                  {session.instructor && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Instructor: </span>
                      <span>{session.instructor.full_name}</span>
                    </div>
                  )}
                </div>
                <Button
                  asChild
                  className="w-full"
                  disabled={session.status !== "live" && new Date(session.scheduled_at) > new Date()}
                >
                  <Link href={`/live/${session.id}`}>
                    {session.status === "live" ? (
                      <>
                        <Video className="h-4 w-4 mr-2" />
                        Join Live
                      </>
                    ) : (
                      "View Details"
                    )}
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



