var db = require('./mssql/db.js');
db.sql('select *  from Catalog',function(err,result){
	console.log( 'result='+JSON.stringify(result));
  if (err) {
    console.log(err);
    return;
  }
  console.log('用户总数为 :',result.length);
});
