const router=require("express").Router();
const c=require("../controllers/taskController");
router.route("/").post(c.createTask).get(c.getTasks);
router.get("/stats",c.getTaskStats);
router.route("/:id").get(c.getTaskById).patch(c.updateTask).delete(c.deleteTask);
module.exports=router;
