'use strict';

var mysql_query = require('../mysql/mysql_query');

//验证存在性
module.exports.existsServ = function(servName, callback) {
	mysql_query('SELECT 1 FROM wm_serv WHERE servName = ?;', [servName], callback);
};

//总行数
module.exports.getServCount = function(servType, callback) {
	var param = [];
	var sql =
		'SELECT COUNT(ta.serv) AS totalRows FROM wm_serv AS ta LEFT JOIN wm_servOpti AS tb ON ta.serv = tb.serv WHERE ta.visible =1 ';
	if (servType == '1') {
		sql += 'AND ta.servType IN (1, 3) ';
	} else if (servType == '2') {
		sql += 'AND ta.servType = 2 ';
	} else if (servType == '3') {
		sql += 'AND ta.servType = 1 ';
	} else if (servType == '4') {
		sql += 'AND ta.servType = 3 ';
	} else if (servType == '5') {
		sql += 'AND ta.servType = 4 ';
	} else if (servType == '6') {
		sql += 'AND ta.servType < 4 ';
	} else if (servType == '7') {
		sql += 'AND ta.servType = 5 ';
	}
	sql += 'GROUP BY ta.serv, ta.servName;';
	mysql_query(sql, param, callback);
};

//列表
module.exports.getServs = function(rowCount, pageIndex, servType, callback) {
	var param = [];
	var sql =
		'SELECT ta.serv, ta.servName, ta.servType FROM wm_serv AS ta LEFT JOIN wm_servOpti AS tb ON ta.serv = tb.serv WHERE ta.visible =1 ';
	if (servType == '1') {
		sql += 'AND ta.servType IN (1, 3) ';
	} else if (servType == '2') {
		sql += 'AND ta.servType = 2 ';
	} else if (servType == '3') {
		sql += 'AND ta.servType = 1 ';
	} else if (servType == '4') {
		sql += 'AND ta.servType = 3 ';
	} else if (servType == '5') {
		sql += 'AND ta.servType = 4 ';
	} else if (servType == '6') {
		sql += 'AND ta.servType < 4 ';
	} else if (servType == '7') {
		sql += 'AND ta.servType = 5 ';
	}
	sql += 'GROUP BY ta.serv, ta.servName ORDER BY IF(ta.servType = 2, 10, ta.servType), ta.serv ';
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
module.exports.getServ = function(serv, callback) {
	mysql_query('SELECT serv, servName FROM wm_serv WHERE serv = ? LIMIT 1;', [serv], callback);
};

//新建
module.exports.newServ = function(servName, callback) {
	mysql_query('INSERT INTO wm_serv (servName) VALUES (?);', [servName], callback);
};

//修改
module.exports.editServ = function(serv, servName, callback) {
	mysql_query('UPDATE wm_serv SET servName = ? WHERE serv = ?;',
		[servName, serv], callback);
};