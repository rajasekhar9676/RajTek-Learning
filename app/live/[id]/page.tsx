"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createSupabaseClient } from "@/lib/supabase/client";
import { LiveSession } from "@/types/database";
import { Video, Calendar, Clock } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function LiveSessionPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.id as string;
  const [session, setSession] = useState<LiveSession | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createSupabaseClient();

  useEffect(() => {
    async function loadSession() {
      const { data, error } = await supabase
        .from("live_sessions")
        .select(`
          *,
          course:courses(*),
          instructor:user_profiles!live_sessions_instructor_id_fkey(*)
        `)
        .eq("id", sessionId)
        .single();

      if (error) {
        console.error("Error loading session:", error);
      } else if (data) {
        setSession(data as any);
      }
      setLoading(false);
    }

    loadSession();
  }, [sessionId, supabase]);

  const handleJoin = () => {
    if (session?.meeting_url) {
      window.open(session.meeting_url, "_blank");
    }
  };

  if (loading) {
    return <div className="container mx-auto px-4 py-8">Loading...</div>;
  }

  if (!session) {
    return <div className="container mx-auto px-4 py-8">Session not found</div>;
  }

  const isLive = session.status === "live";
  const isUpcoming = new Date(session.scheduled_at) > new Date();

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">{session.title}</CardTitle>
          <CardDescription>{session.description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span>{formatDate(session.scheduled_at)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span>
                {new Date(session.scheduled_at).toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
            {session.duration_minutes && (
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span>Duration: {session.duration_minutes} minutes</span>
              </div>
            )}
          </div>

          {isLive ? (
            <div className="space-y-4">
              <div className="p-4 bg-green-100 dark:bg-green-900/20 rounded-lg">
                <p className="font-semibold text-green-800 dark:text-green-200">
                  Session is live now!
                </p>
              </div>
              <Button onClick={handleJoin} className="w-full" size="lg">
                <Video className="h-5 w-5 mr-2" />
                Join Live Session
              </Button>
            </div>
          ) : isUpcoming ? (
            <div className="p-4 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
              <p className="text-blue-800 dark:text-blue-200">
                This session is scheduled for {formatDate(session.scheduled_at)}. 
                You'll be able to join when it starts.
              </p>
            </div>
          ) : session.recording_url ? (
            <div className="space-y-4">
              <p className="text-muted-foreground">This session has ended. Watch the recording:</p>
              <Button asChild className="w-full">
                <a href={session.recording_url} target="_blank" rel="noopener noreferrer">
                  Watch Recording
                </a>
              </Button>
            </div>
          ) : (
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-muted-foreground">This session has ended.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}



