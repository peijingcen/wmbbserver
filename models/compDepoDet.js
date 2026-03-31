'use strict';

var mysql_query = require('../mysql/mysql_query');

//新建
module.exports.newcompDepoDet = function(comp, amount, balance, callback) {
	mysql_query('INSERT INTO wm_compDepoDet (comp, amount, balance, creatTime) '+
	'VALUES ( ?,?,?,NOW() ); ',
	[comp, amount, balance], callback);
};

module.exports.getcompDepoDetCount = function(comp, callback) {
	var param = [];
	var sql = 'SELECT COUNT(ta.compDepoDet) AS totalRows FROM wm_compDepoDet ta '+
	'LEFT JOIN wm_comp tc ON ta.comp = tc.comp WHERE 1=1 ';
	if (comp && comp != 0) {
		sql += 'AND (ta.comp = ?) ';
		param.push(comp);
	}
	sql += ';';
	mysql_query(sql, param, callback);
};

//列表
module.exports.getcompDepoDets = function(rowCount, pageIndex, comp, callback) {
	var param = [];
	var sql = 'SELECT ta.compDepoDet, ta.comp, td.userAcco AdmiuserAcco, tc.compAlia, '+
	'ta.amount, ta.creatTime, ta.balance ' +
	'FROM wm_compDepoDet ta '+
	'LEFT JOIN wm_comp tc ON ta.comp = tc.comp '+
	'LEFT JOIN wm_user td ON td.user = tc.admi '+
	'WHERE 1=1 ';

	if (comp && comp != 0) {
		sql += 'AND (ta.comp = ?) ';
		param.push(comp);
	}
	sql += 'ORDER BY ta.compDepoDet DESC ';
	if (rowCount && rowCount != '0') {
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

//余额
module.exports.getResidual = function(comp, callback) {
	var residual;
	var param = [comp];
	var sql = 'SELECT  comp,IFNULL(balance,0) residual FROM wm_compDepoDet WHERE comp = ? ORDER BY compDepoDet desc LIMIT 1;';
	mysql_query(sql, param, function(err, resComp){ 
		if (resComp.length>0) { 
			residual=resComp[0].residual;
		} else {
			residual=0;
		}
		callback(false,[{"comp":comp, "residual":residual}]);
	});
};
