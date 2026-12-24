const fs=require("fs");
const req=["api/reviews.js","api/admin/reviews.js","api/reviews/[id].js","api/_reviewsStore.js","frontend/src/data/catalogTaxonomy.js","frontend/src/data/selectionState.js","frontend/src/components/StringArtGenerator.jsx","frontend/public/stringart-worker.js"];
for(const f of req){if(!fs.existsSync(f)){console.error("MISSING",f);process.exit(1);}}
const stray=["frontend/src/c.id","frontend/src/s.id","frontend/src/components/{"].filter((f)=>fs.existsSync(f));
if(stray.length){console.error("STRAY",stray);process.exit(1);}
console.log("VERIFY_OK",req.length);
