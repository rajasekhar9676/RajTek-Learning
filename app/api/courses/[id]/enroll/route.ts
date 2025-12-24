import { createServerSupabaseClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const courseId = params.id;

    // Check if already enrolled
    const { data: existing } = await supabase
      .from("enrollments")
      .select("*")
      .eq("user_id", user.id)
      .eq("course_id", courseId)
      .single();

    if (existing) {
      return NextResponse.json({ message: "Already enrolled" });
    }

    // Create enrollment
    const { error } = await supabase
      .from("enrollments")
      .insert({
        user_id: user.id,
        course_id: courseId,
      });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    // Update course student count
    await supabase.rpc("increment_course_students", { course_id: courseId });

    return NextResponse.json({ message: "Enrolled successfully" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}



