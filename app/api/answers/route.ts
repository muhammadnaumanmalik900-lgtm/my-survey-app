import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "secret";
function getUserId(request: Request) {
  const auth = request.headers.get("authorization");
  if (!auth) return null;

  try {
    const token = auth.split(" ")[1];
    const decode = jwt.verify(token, JWT_SECRET) as { userId: number };
    return decode.userId;
  } catch {
    return null;
  }
}


export async function GET(req: Request) {
  const userId = getUserId(req);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const answers = await prisma.answer.findMany({
    where: { userId },
    include: { question: true }
  });

  return NextResponse.json(answers.map((answer) => ({
    title: answer.question.title,
    description: answer.question.description,
    answer: answer.text
  })));
}

export async function POST(request: Request) {
  try {
    const userId = getUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { answers } = await request.json(); // {questionId: "answer"}
    if (!answers || typeof answers !== 'object') {
      return NextResponse.json({ error: "Invalid answers format" }, { status: 400 });
    }
    for (const [questionId, text] of Object.entries(answers)) {
      if (typeof text !== 'string' || text.trim() === '') {
        return NextResponse.json({ error: `Invalid answer for question ${questionId}` }, { status: 400 });
      }
      const existingAnswer = await prisma.answer.findFirst({
        where: {
          userId: userId,
          questionId: Number(questionId)
        }
      });

      if (existingAnswer) {
        await prisma.answer.update({
          where: { id: existingAnswer.id },
          data: { text: text as string }
        });
      } else {
        await prisma.answer.create({
          data: {
            text: text as string,
            questionId: Number(questionId),
            userId
          }
        });
      }
    }
    return NextResponse.json({ message: "Answers saved successfully." }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to save answers." }, { status: 500 });
  }
}
  
