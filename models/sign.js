'use strict';

var mysql_query = require('../mysql/mysql_query');

//验证存在性
module.exports.existssign = function(signName, signType, callback) {
	mysql_query('SELECT 1 FROM wm_sign WHERE signName = ? AND signType = ?;', [signName, signType], callback);
};

//总行数
module.exports.getsignCount = function(signType, callback) {
	var param = [];
	var sql = 'SELECT COUNT(sign) AS totalRows FROM wm_sign WHERE signType = ?;';
	param.push(signType);
	mysql_query(sql, param, callback);
};

//列表
module.exports.getsigns = function(rowCount, pageIndex, signType, callback) {
	var param = [];
	var sql = 'SELECT sign, signName, signType, 0 signcheck FROM wm_sign ';
	if (signType == 1) {
		sql += 'WHERE signType = ? ';
		param.push(signType);
	} 
	sql += 'ORDER BY signType, CONVERT( signName USING gbk ) ';
	if (rowCount && rowCount != 0) {
		sql += 'limit ?, ? ';
		if (!pageIndex) {
			pageIndex = 1;
		}
		param.push((pageIndex - 1) * rowCount);
		param.push(parseInt(rowCount));
	}
	sql += ';';
	mysql_query(sql, param, callback);
};

//详情
module.exports.getsign = function(sign, callback) {
	mysql_query('SELECT sign, signName, signType FROM wm_sign WHERE sign = ? LIMIT 1;', [sign], callback);
};

//新建
module.exports.newsign = function(signName, signType, callback) {
	mysql_query('INSERT INTO wm_sign (signName, signType) VALUES (?, ?);', [signName, signType], callback);
};

//修改
module.exports.editsign = function(sign, signName, signType, callback) {
	mysql_query('UPDATE wm_sign SET signName = ?, signType =?  WHERE sign = ?;',
		[signName, signType, sign], callback);
};