import {useEffect,useState} from "react";
import {Card,Button,StatusChip} from "@/components/ui";
import {formatDate} from "@/lib/format";
import {db} from "@/demo/db";
import {decideStudentLeave,listPendingStudentLeaves} from "@/services/student-portal-service";
import type {DemoRole} from "@/shared/demo-types";
export function StudentLeaveApprovals({schoolId,userId,role,onNotice}:{schoolId:string;userId:string;role:DemoRole;onNotice:(s:string)=>void}){
 const [rows,setRows]=useState<Awaited<ReturnType<typeof listPendingStudentLeaves>>>([]);
 const load=async()=>{const pending=await listPendingStudentLeaves(schoolId,role);setRows(pending);};
 useEffect(()=>{void load();},[schoolId,role]);
 const decide=async(id:string,approve:boolean)=>{const r=await decideStudentLeave(schoolId,userId,role,id,approve);onNotice(r.ok?(approve?"Leave approved and attendance updated.":"Leave rejected."):r.error.message);await load();};
 const [names,setNames]=useState<Record<string,string>>({});
 useEffect(()=>{void db.students.where("schoolId").equals(schoolId).toArray().then(students=>setNames(Object.fromEntries(students.map(s=>[s.id,s.fullName]))));},[schoolId]);
 if(!["school_owner","principal","school_admin"].includes(role))return null;
 return <Card><h2>Student leave approvals</h2>{rows.length?rows.map(row=><div className="demo-list-row" key={row.id}><div><strong>{names[row.studentId]??"Student"} · {formatDate(row.startDate)} – {formatDate(row.endDate)}</strong><small>{row.reason}</small><StatusChip status="pending" label="Pending"/></div><div className="demo-exam-actions"><Button onClick={()=>void decide(row.id,true)}>Approve</Button><Button variant="secondary" onClick={()=>void decide(row.id,false)}>Reject</Button></div></div>):<p className="demo-muted">No pending leave requests.</p>}</Card>;
}
