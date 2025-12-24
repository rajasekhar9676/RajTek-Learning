"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createSupabaseClient } from "@/lib/supabase/client";
import { Course, CourseModule, Lesson, Enrollment } from "@/types/database";
import { VideoPlayer } from "@/components/course/video-player";
import { CheckCircle, PlayCircle, Lock } from "lucide-react";
import Link from "next/link";

export default function CourseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = params.id as string;
  const [course, setCourse] = useState<Course | null>(null);
  const [modules, setModules] = useState<CourseModule[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createSupabaseClient();

  useEffect(() => {
    async function loadCourse() {
      const { data: { user } } = await supabase.auth.getUser();
      
      // Load course
      const { data: courseData } = await supabase
        .from("courses")
        .select(`
          *,
          instructor:user_profiles!courses_instructor_id_fkey(*)
        `)
        .eq("id", courseId)
        .single();

      if (courseData) {
        setCourse(courseData as Course);
      }

      // Load modules
      const { data: modulesData } = await supabase
        .from("course_modules")
        .select("*")
        .eq("course_id", courseId)
        .order("order_index");

      if (modulesData) {
        setModules(modulesData as CourseModule[]);
      }

      // Load lessons
      const { data: lessonsData } = await supabase
        .from("lessons")
        .select("*")
        .in(
          "module_id",
          modulesData?.map((m) => m.id) || []
        )
        .order("order_index");

      if (lessonsData) {
        setLessons(lessonsData as Lesson[]);
        if (lessonsData.length > 0) {
          setSelectedLesson(lessonsData[0] as Lesson);
        }
      }

      // Check enrollment
      if (user) {
        const { data: enrollmentData } = await supabase
          .from("enrollments")
          .select("*")
          .eq("user_id", user.id)
          .eq("course_id", courseId)
          .single();

        if (enrollmentData) {
          setEnrollment(enrollmentData as Enrollment);
        }
      }

      setLoading(false);
    }

    loadCourse();
  }, [courseId, supabase]);

  const handleEnroll = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      router.push("/login");
      return;
    }

    const { error } = await supabase
      .from("enrollments")
      .insert({
        user_id: user.id,
        course_id: courseId,
      });

    if (error) {
      console.error("Enrollment error:", error);
    } else {
      router.refresh();
    }
  };

  if (loading) {
    return <div className="container mx-auto px-4 py-8">Loading...</div>;
  }

  if (!course) {
    return <div className="container mx-auto px-4 py-8">Course not found</div>;
  }

  const isEnrolled = !!enrollment;
  const canAccess = isEnrolled || course.is_free;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2">
          {selectedLesson ? (
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>{selectedLesson.title}</CardTitle>
                  <CardDescription>{selectedLesson.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  {canAccess || selectedLesson.is_preview ? (
                    <VideoPlayer
                      url={selectedLesson.video_url || ""}
                      lessonId={selectedLesson.id}
                    />
                  ) : (
                    <div className="aspect-video bg-muted flex items-center justify-center rounded-lg">
                      <div className="text-center">
                        <Lock className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                        <p className="text-muted-foreground">Enroll to access this lesson</p>
                        <Button onClick={handleEnroll} className="mt-4">
                          Enroll Now
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">Select a lesson to start learning</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Course Content</CardTitle>
            </CardHeader>
            <CardContent>
              {modules.map((module) => {
                const moduleLessons = lessons.filter((l) => l.module_id === module.id);
                return (
                  <div key={module.id} className="mb-4">
                    <h3 className="font-semibold mb-2">{module.title}</h3>
                    <div className="space-y-1">
                      {moduleLessons.map((lesson) => (
                        <button
                          key={lesson.id}
                          onClick={() => setSelectedLesson(lesson)}
                          className={`w-full text-left p-2 rounded-md flex items-center gap-2 hover:bg-muted ${
                            selectedLesson?.id === lesson.id ? "bg-muted" : ""
                          }`}
                        >
                          {lesson.lesson_type === "video" ? (
                            <PlayCircle className="h-4 w-4" />
                          ) : (
                            <CheckCircle className="h-4 w-4" />
                          )}
                          <span className="text-sm">{lesson.title}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {!isEnrolled && (
            <Card>
              <CardHeader>
                <CardTitle>Enroll in Course</CardTitle>
                <CardDescription>{course.title}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button onClick={handleEnroll} className="w-full">
                  {course.is_free ? "Enroll Free" : `Enroll - $${course.price}`}
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}



