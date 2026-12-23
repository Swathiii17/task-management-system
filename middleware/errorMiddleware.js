function notFound(req,res,next) {
  res.status(404).json({success:false,message:`Route not found: ${req.method} ${req.originalUrl}`});
}
function errorHandler(error,req,res,next) {
  console.error(error);
  if (error.name==="ValidationError") {
    const errors=Object.values(error.errors).map(item=>item.message);
    return res.status(400).json({success:false,message:"Validation failed",errors});
  }
  if (error.name==="CastError") return res.status(400).json({success:false,message:"Invalid value supplied"});
  res.status(500).json({success:false,message:"Internal server error"});
}
module.exports={notFound,errorHandler};
