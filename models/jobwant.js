'use strict';

var mysql_query = require('../mysql/mysql_query');


//总行数
module.exports.getjobwantCount = function(callback) {
	var param = [];
	var sql = 'SELECT COUNT(jobwant) AS totalRows FROM wm_jobwant;';
	mysql_query(sql, param, callback);
};


//列表
module.exports.getjobwants = function(rowCount, pageIndex, hiringName, salary, callback) {
	var param = [];
	var sql = 'SELECT ta.jobwant,ta.Name,ta.Type,ta.hiring, td.hiringName, ta.salary, tc.salaryName, ' +
		'ta.jobcity,ta.comedate,ta.sex,ta.Nativeplace,ta.marriage,ta.education,ta.livecity, ' +
		'CONCAT(IFNULL(tl1.`Name`,\'\'),IFNULL(tl2.`Name`,\'\'),IFNULL(tl3.`Name`,\'\')) jobcityName, ' +
		'CONCAT(IFNULL(tm1.`Name`,\'\'),IFNULL(tm2.`Name`,\'\'),IFNULL(tm3.`Name`,\'\')) NativeName, ' +
		'CONCAT(IFNULL(tn1.`Name`,\'\'),IFNULL(tn2.`Name`,\'\'),IFNULL(tn3.`Name`,\'\')) livecityName, ' +
		'ta.workingyears,ta.workexperience,ta.certificate,ta.Ismember,ta.Recommender,ta.interviewer, ' +
		'ta.borndate, ta.RecommendCom,ta.Interviewtime,ta.IsPass,ta.officialtime,ta.Gradschool, ta.major,ta.Enable ' +
		'FROM wm_jobwant ta ' +
		'LEFT JOIN wm_salary tc ON ta.salary = tc.salary ' +
		'LEFT JOIN wm_hiring td ON ta.hiring = td.hiring ' +
		'LEFT JOIN china tl1 ON ROUND(ta.jobcity/10000)*10000 = tl1.id  AND tl1.Pid=0 ' +
		'LEFT JOIN china tl2 ON ROUND(ta.jobcity/100)*100 = tl2.id ' +
		'LEFT JOIN china tl3 ON ta.jobcity = tl3.id ' +
		'LEFT JOIN china tm1 ON ROUND(ta.Nativeplace/10000)*10000 = tm1.id  AND tm1.Pid=0 ' +
		'LEFT JOIN china tm2 ON ROUND(ta.Nativeplace/100)*100 = tm2.id ' +
		'LEFT JOIN china tm3 ON ta.Nativeplace = tm3.id ' +
		'LEFT JOIN china tn1 ON ROUND(ta.livecity/10000)*10000 = tn1.id  AND tn1.Pid=0 ' +
		'LEFT JOIN china tn2 ON ROUND(ta.livecity/100)*100 = tn2.id ' +
		'LEFT JOIN china tn3 ON ta.livecity = tn3.id ' +
		'WHERE ta.Enable = 1 ';
	if (hiringName) {
		sql += 'AND td.hiringName = ? ';
		param.push(hiringName);
	}
	if (salary) {
		sql += 'AND ta.salary = ?';
		param.push(salary);
	}
	if (rowCount && rowCount != 0) {
		sql += 'limit ?, ? ';
		if (!pageIndex) {
			pageIndex = 1;
		}
		param.push((pageIndex - 1) * rowCount);
		param.push(parseInt(rowCount));
	}
	sql += ';';
	console.log(sql);
	mysql_query(sql, param, callback);
};



//详情
module.exports.getjobwant = function(jobwant, callback) {
	var param = [];
	var sql =
		'SELECT ta.jobwant,ta.Name,ta.Type,ta.hiring, td.hiringName, ta.salary, tc.salaryName, tp.portName, ta.jobcity,ta.comedate,ta.sex,ta.Nativeplace,ta.marriage,ta.education,ta.livecity, ' +
		'CONCAT(IFNULL(tl1.`Name`,\'\'),IFNULL(tl2.`Name`,\'\'),IFNULL(tl3.`Name`,\'\')) jobcityName, ' +
		'CONCAT(IFNULL(tm1.`Name`,\'\'),IFNULL(tm2.`Name`,\'\'),IFNULL(tm3.`Name`,\'\')) NativeName, ' +
		'CONCAT(IFNULL(tn1.`Name`,\'\'),IFNULL(tn2.`Name`,\'\'),IFNULL(tn3.`Name`,\'\')) livecityName, ' +
		'ta.borndate,ta.workingyears,ta.workexperience,ta.certificate,ta.Telephone,ta.Gradschool, ta.major, ' +
		'ta.Ismember,ta.Recommender,ta.interviewer,ta.RecommendCom,ta.Interviewtime,ta.IsPass,ta.officialtime,ta.Enable ' +
		'FROM wm_jobwant ta ' +
		'LEFT JOIN wm_salary tc ON ta.salary = tc.salary ' +
		'LEFT JOIN wm_hiring td ON ta.hiring = td.hiring ' +
		'LEFT JOIN wm_port tp ON ta.port = tp.port ' +
		'LEFT JOIN china tl1 ON ROUND(ta.jobcity/10000)*10000 = tl1.id  AND tl1.Pid=0 ' +
		'LEFT JOIN china tl2 ON ROUND(ta.jobcity/100)*100 = tl2.id ' +
		'LEFT JOIN china tl3 ON ta.jobcity = tl3.id ' +
		'LEFT JOIN china tm1 ON ROUND(ta.Nativeplace/10000)*10000 = tm1.id  AND tm1.Pid=0 ' +
		'LEFT JOIN china tm2 ON ROUND(ta.Nativeplace/100)*100 = tm2.id ' +
		'LEFT JOIN china tm3 ON ta.Nativeplace = tm3.id ' +
		'LEFT JOIN china tn1 ON ROUND(ta.livecity/10000)*10000 = tn1.id  AND tn1.Pid=0 ' +
		'LEFT JOIN china tn2 ON ROUND(ta.livecity/100)*100 = tn2.id ' +
		'LEFT JOIN china tn3 ON ta.livecity = tn3.id ' +
		'WHERE ta.jobwant = ?; ';
	param.push(jobwant);
	mysql_query(sql, param, callback);
};

//新建
module.exports.newjobwant = function(wxtoken, Name, borndate, port, hiring, salary, sex, marriage,
	education, workingyears, workexperience,
	Telephone, Gradschool, major, callback) {
	mysql_query(
		'INSERT INTO wm_jobwant (wxtoken, Name, borndate, port, hiring, salary, sex, marriage, education, workingyears, workexperience, ' +
		'Telephone, Gradschool, major, Enable) ' +
		'VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1);',
		[wxtoken,Name, borndate, port, hiring, salary, sex, marriage, education, 
			workingyears, workexperience,Telephone, Gradschool, major
		], callback);
};

//修改
module.exports.editjobwant = function(wxtoken, Name, borndate, port,  hiring, salary, sex, marriage, 
	education, workingyears, workexperience, Telephone, Gradschool, major, callback) {
	mysql_query(
		'UPDATE wm_jobwant SET Name=?, borndate=?, port=?, hiring=?, salary=?, sex=?, marriage=?, education=?, workingyears=?, workexperience=?, ' +
		'Telephone=?, Gradschool=?, major=?, Enable=1 WHERE wxtoken=?;',
		[Name, borndate, port, hiring, salary, sex, marriage, education, 
			workingyears, workexperience, Telephone, Gradschool, major, wxtoken
		], callback);
};

module.exports.getjobwantBywxtoken = function(recwxtoken, callback) {
	console.log('recwxtoken='+recwxtoken);
	var param = [];
	var sql =
		'SELECT ta.jobwant,ta.wxtoken,ta.Name,ta.Type,ta.hiring, td.hiringName, ta.salary, tc.salaryName, tp.portName, ta.jobcity,ta.comedate,ta.sex,ta.Nativeplace,ta.marriage,ta.education,ta.livecity, ' +
		'CONCAT(IFNULL(tl1.`Name`,\'\'),IFNULL(tl2.`Name`,\'\'),IFNULL(tl3.`Name`,\'\')) jobcityName, ' +
		'CONCAT(IFNULL(tm1.`Name`,\'\'),IFNULL(tm2.`Name`,\'\'),IFNULL(tm3.`Name`,\'\')) NativeName, ' +
		'CONCAT(IFNULL(tn1.`Name`,\'\'),IFNULL(tn2.`Name`,\'\'),IFNULL(tn3.`Name`,\'\')) livecityName, ' +
		'ta.borndate,ta.workingyears,IFNULL(ta.workexperience,\'\') workexperience,ta.certificate,ta.Telephone,ta.Gradschool, ta.major, ' +
		'ta.Ismember,ta.Recommender,ta.interviewer,ta.RecommendCom,ta.Interviewtime,ta.IsPass,ta.officialtime,ta.Enable ' +
		'FROM wm_jobwant ta ' +
		'LEFT JOIN wm_salary tc ON ta.salary = tc.salary ' +
		'LEFT JOIN wm_hiring td ON ta.hiring = td.hiring ' +
		'LEFT JOIN wm_port tp ON ta.port = tp.port ' +
		'LEFT JOIN china tl1 ON ROUND(ta.jobcity/10000)*10000 = tl1.id  AND tl1.Pid=0 ' +
		'LEFT JOIN china tl2 ON ROUND(ta.jobcity/100)*100 = tl2.id ' +
		'LEFT JOIN china tl3 ON ta.jobcity = tl3.id ' +
		'LEFT JOIN china tm1 ON ROUND(ta.Nativeplace/10000)*10000 = tm1.id  AND tm1.Pid=0 ' +
		'LEFT JOIN china tm2 ON ROUND(ta.Nativeplace/100)*100 = tm2.id ' +
		'LEFT JOIN china tm3 ON ta.Nativeplace = tm3.id ' +
		'LEFT JOIN china tn1 ON ROUND(ta.livecity/10000)*10000 = tn1.id  AND tn1.Pid=0 ' +
		'LEFT JOIN china tn2 ON ROUND(ta.livecity/100)*100 = tn2.id ' +
		'LEFT JOIN china tn3 ON ta.livecity = tn3.id ' +
		'WHERE ta.wxtoken = ?; ';
	param.push(recwxtoken);
	mysql_query(sql, param, callback);
};