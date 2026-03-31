'use strict';

var mysql_query = require('../mysql/mysql_query');

//列表
module.exports.getscorestandard = function(callback) {
	var param = [];
	var sql = 'SELECT ta.scorestandard, ta.EType, ta.score, ta.remark ' +
		'FROM wm_scorestandard ta WHERE ta.Porder>0 order by ta.Porder ; ' ;
	mysql_query(sql, param, callback);
};

//修改标准
module.exports.newcorestandard = function(EType,score, remark, callback) {
	mysql_query('INSERT INTO wm_scorestandard(EType, score,remark) VALUES(?, ?, ?);',
	[EType, score, remark], callback);
};

//修改标准
module.exports.editscorestandard = function(scorestandard, score, remark, callback) {
	mysql_query('UPDATE wm_scorestandard SET score = ?, remark = ? WHERE scorestandard = ?;',
	[score, remark, scorestandard], callback);
};