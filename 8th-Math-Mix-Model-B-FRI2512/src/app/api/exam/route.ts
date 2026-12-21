import {db} from '@/db';
import {attempts} from '@/db/schema';
import {eq,desc} from 'drizzle-orm';
import {grade,key} from '../../grading';
import {paper} from '../../paper';
export async function POST(req:Request){
 const {name,answers,password,id,scores}=await req.json();
 const reject=()=>Response.json({}, {status:400});
 if(password!==undefined){
 if(password!==(process.env.TEACHER_PASSWORD||'somer173'))return Response.json({}, {status:403});
 if(id){if(!Number.isInteger(id)||!Array.isArray(scores)||scores.length!==30||!paper.every((p,i)=>Array.isArray(scores[i])&&scores[i].length===p.marks.length&&p.marks.every((m,j)=>Number.isInteger(scores[i][j])&&scores[i][j]>=0&&scores[i][j]<=m)))return reject();await db.update(attempts).set({scores}).where(eq(attempts.id,id))}
 return Response.json({key,list:await db.select().from(attempts).orderBy(desc(attempts.id))})}
 if(typeof name!=='string'||!name.trim()||name.length>90||!Array.isArray(answers)||answers.length!==30||!paper.every((p,i)=>Array.isArray(answers[i])&&answers[i].length===p.labels.length&&answers[i].every((s:unknown)=>typeof s==='string'&&s.trim()&&s.length<=400)))return reject();
 const result={name,answers,scores:grade(answers)};await db.insert(attempts).values(result);return Response.json({key,result});
}
