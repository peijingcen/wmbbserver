'use strict';

var mysql_query = require('../mysql/mysql_query');

//总行数
module.exports.getServOptiCount = function(serv, callback) {
	var param = [];
	var sql = 'SELECT COUNT(servOpti) AS totalRows FROM wm_servOpti WHERE visible=1 ';
	if (serv && serv != '0') {
		sql += 'AND serv = ? ';
		param.push(serv);
	}
	sql += ';';
	mysql_query(sql, param, callback);
};

//列表
module.exports.getServOptis = function(rowCount, pageIndex, serv, callback) {
	var param = [];
	var sql = 'SELECT servOpti, serv, `name` FROM wm_servOpti WHERE visible=1 ';
	if (serv && serv != '0') {
		sql += 'AND serv = ? ';
		param.push(serv);
	}
	if (rowCount && rowCount != '0') {
		sql += 'LIMIT ?, ? ';
		if (!pageIndex || pageIndex == '0') {
			pageIndex = 1;
		}
		param.push((pageIndex - 1) * rowCount);
		param.push(parseInt(rowCount));
	}
	sql += ';';
	mysql_query(sql, param, callback);
};

//详情
module.exports.getServOpti = function(servOpti, callback) {
	mysql_query('SELECT servOpti, serv, `name` FROM wm_servOpti WHERE servOpti = ? LIMIT 1;', [servOpti], callback);
};


//验证存在性
module.exports.existsServOpti = function(serv, name, callback) {
	mysql_query('SELECT 1 FROM wm_servOpti WHERE serv = ? AND `name` = ? ;', [serv, name], callback);
};

//新建
module.exports.newServOpti = function(serv, name, callback) {
	mysql_query('INSERT INTO wm_servOpti (serv, `name`) VALUES (?, ?);', [serv, name], callback);
};

//修改
module.exports.editServOpti = function(servOpti, serv, name, callback) {
	mysql_query('UPDATE wm_servOpti SET serv = ?, `name` = ? WHERE servOpti = ?;',
		[serv, name, servOpti], callback);
};