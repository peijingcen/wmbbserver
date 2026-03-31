'use strict';

var mysql_query = require('../mysql/mysql_query');



//列表
module.exports.getSalarys = function(callback) {
	var param = [];
	var sql = 'SELECT salary, salaryName,Forder  FROM wm_salary ';
	sql+='ORDER BY Forder, salaryName;';
	mysql_query(sql, param, callback);
};

