'use strict';

var mysql_query = require('../mysql/mysql_query');


//城市列表
module.exports.getcities = function(Name, callback) {
	var param = [];
	var sql = 'SELECT ta.id cityid, ta.city cityname, tb.province provinceName ' +
	' FROM cities ta ' +
	' INNER JOIN provinces tb on ta.provinceid = tb.provinceid ';
	if (Name) {
	Name = '%'+Name+'%';
	sql += 'WHERE ta.city like ? ';
	param.push(Name);
	}

	mysql_query(sql, param, callback);
};


//省列表
module.exports.getprovinces = function(Name, callback) {
	var param = [];
	var sql = 'SELECT ta.id, ta.provinceid , ta.province provinceName ' +
	' FROM provinces ta ' ;
	if (Name) {
		Name = '%'+Name+'%';
		sql += 'WHERE ta.province like ? ';
		param.push(Name);
	}

	mysql_query(sql, param, callback);
};

//校列表
module.exports.getschools = function(Name, callback) {
	var param = [];
	var sql = 'SELECT ta.school, ta.name schoolName ' +
	' FROM wm_school ta ' ;
	if (Name) {
		Name = '%'+Name+'%';
		sql += 'WHERE ta.name like ? ';
		param.push(Name);
	}

	mysql_query(sql, param, callback);
};