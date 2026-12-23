const mongoose = require("mongoose");
const Task = require("../models/taskModel");
const STATUSES = ["Pending", "In Progress", "Completed"];
const PRIORITIES = ["Low", "Medium", "High"];
const FIELDS = ["title", "description", "status", "priority", "dueDate"];

function validate(body, update = false) {
  const errors = [];
  if (!body || typeof body !== "object" || Array.isArray(body)) return ["Body must be a JSON object"];
  const keys = Object.keys(body);
  const unknown = keys.filter(k => !FIELDS.includes(k));
  if (unknown.length) errors.push("Unknown field(s): " + unknown.join(", "));
  if (!update && (typeof body.title !== "string" || !body.title.trim())) errors.push("A non-empty title is required");
  if (update && "title" in body && (typeof body.title !== "string" || !body.title.trim())) errors.push("Title must be a non-empty string");
  if ("description" in body && typeof body.description !== "string") errors.push("Description must be a string");
  if ("status" in body && !STATUSES.includes(body.status)) errors.push("Status must be Pending, In Progress or Completed");
  if ("priority" in body && !PRIORITIES.includes(body.priority)) errors.push("Priority must be Low, Medium or High");
  if ("dueDate" in body && body.dueDate !== null && body.dueDate !== "" && Number.isNaN(Date.parse(body.dueDate))) errors.push("dueDate must be a valid date or null");
  if (update && keys.length === 0) errors.push("Provide at least one field to update");
  return errors;
}
const bad = (res, message, errors) => res.status(400).json({success:false, message, ...(errors ? {errors} : {})});

exports.createTask = async (req,res,next) => {
  try {
    const errors = validate(req.body);
    if (errors.length) return bad(res,"Validation failed",errors);
    const task = await Task.create(req.body);
    res.status(201).json({success:true,message:"Task created successfully",data:task});
  } catch(e) { next(e); }
};

exports.getTasks = async (req,res,next) => {
  try {
    const {status,priority,search,sort,page="1",limit="10",overdue} = req.query;
    const filter = {};
    if (status) { if (!STATUSES.includes(status)) return bad(res,"Invalid status"); filter.status=status; }
    if (priority) { if (!PRIORITIES.includes(priority)) return bad(res,"Invalid priority"); filter.priority=priority; }
    if (search) filter.title={$regex:search,$options:"i"};
    if (overdue === "true") { filter.dueDate={$lt:new Date(),$ne:null}; filter.status={$ne:"Completed"}; }
    else if (overdue && overdue !== "false") return bad(res,"overdue must be true or false");
    const sorts={latest:{createdAt:-1},oldest:{createdAt:1},dueDate:{dueDate:1,createdAt:-1}};
    if (sort && !sorts[sort]) return bad(res,"sort must be latest, oldest or dueDate");
    const p=Number(page), l=Number(limit);
    if (!Number.isInteger(p)||p<1||!Number.isInteger(l)||l<1||l>100) return bad(res,"page must be >= 1 and limit must be between 1 and 100");
    const total=await Task.countDocuments(filter);
    const tasks=await Task.find(filter).sort(sorts[sort]||sorts.latest).skip((p-1)*l).limit(l);
    res.status(200).json({success:true,message:"Tasks retrieved successfully",count:tasks.length,pagination:{total,page:p,limit:l,totalPages:Math.ceil(total/l)},data:tasks});
  } catch(e) { next(e); }
};

exports.getTaskStats = async (req,res,next) => {
  try {
    const [total,pending,inProgress,completed]=await Promise.all([
      Task.countDocuments(),Task.countDocuments({status:"Pending"}),
      Task.countDocuments({status:"In Progress"}),Task.countDocuments({status:"Completed"})
    ]);
    res.status(200).json({success:true,message:"Task summary retrieved successfully",data:{total,pending,inProgress,completed}});
  } catch(e) { next(e); }
};

exports.getTaskById = async (req,res,next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) return bad(res,"Invalid task ID");
    const task=await Task.findById(req.params.id);
    if (!task) return res.status(404).json({success:false,message:"Task not found"});
    res.status(200).json({success:true,message:"Task retrieved successfully",data:task});
  } catch(e) { next(e); }
};

exports.updateTask = async (req,res,next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) return bad(res,"Invalid task ID");
    const errors=validate(req.body,true);
    if (errors.length) return bad(res,"Validation failed",errors);
    const updates={...req.body};
    if (updates.dueDate === "") updates.dueDate=null;
    const task=await Task.findByIdAndUpdate(req.params.id,updates,{new:true,runValidators:true});
    if (!task) return res.status(404).json({success:false,message:"Task not found"});
    res.status(200).json({success:true,message:"Task updated successfully",data:task});
  } catch(e) { next(e); }
};

exports.deleteTask = async (req,res,next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) return bad(res,"Invalid task ID");
    const task=await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({success:false,message:"Task not found"});
    res.status(200).json({success:true,message:"Task deleted successfully",data:task});
  } catch(e) { next(e); }
};
