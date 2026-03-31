'use strict'; //后台用户

var mysql_query = require('../mysql/mysql_query');

//行数get
module.exports.getUserCount = function(acco, callback) {
	var param = [];
	var sql = 'SELECT COUNT(platUser) AS totalRows FROM wm_platUser ';
	if (acco) {
		acco = '%' + acco + '%';
		sql += 'WHERE userAcco LIKE ? OR mobi LIKE ? ';
		param.push(acco, acco);
	}
	sql += ';';
	mysql_query(sql, param, callback);
};

//列表get
module.exports.getUsers = function(acco, callback) {
	var param = [];
	var sql =
		'SELECT platUser, userAcco, CONCAT(posi,\'-\',`name`) `name`, posi, regi, phon, mobi, type, enab FROM wm_platUser WHERE IsCab =1 ';
	if (acco) {
		acco = '%' + acco + '%';
		sql += 'AND userAcco LIKE ? OR mobi LIKE ? ';
		param.push(acco, acco);
	}
	sql += ';';
	mysql_query(sql, param, callback);
};