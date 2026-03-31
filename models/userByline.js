'use strict';

var mysql_query = require('../mysql/mysql_query');

//新建
module.exports.newuserByline = function(user, line, enable, callback) {
	console.log('user='+user);
	console.log('line='+line);
	mysql_query('INSERT INTO wm_userByline (user,line,enable) VALUES (?,?,?);', [user, line, enable], callback);
};

//验证存在性
module.exports.existsuserByline = function(user, line, callback) {
	mysql_query('SELECT userByline FROM wm_userByline WHERE user = ? and line = ? ;', [user, line], callback);
};

//修改
module.exports.edituserByline = function(userByline, enable, callback) {
	console.log('line='+userByline);
	mysql_query('UPDATE wm_userByline SET enable = ?  WHERE userByline = ?;', [enable, userByline], callback);
};

module.exports.selectuserByline = function(user, lineType, callback) {
	console.log('user='+user);
	var param = [];
	var sql = 'SELECT ta.line, ta.lineName, IFNULL(tb.`enable`,0) `enable` from wm_line ta '+
		'LEFT JOIN (select `user`,line,`enable` from wm_userByline where  `user` = ?) tb on ta.line = tb.line '+
		'WHERE (ta.lineType = ? OR ?= 0); ';
	param.push(user,lineType,lineType);	
  mysql_query(sql, param, callback);
};

