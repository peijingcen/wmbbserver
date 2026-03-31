'use strict';

var mysql_query = require('../mysql/mysql_query');

//总行数
module.exports.getpreCount = function(comp, preTimeFrom, preTimeTo, IsEffe, callback) {
	var param = [];
	var sql = 'SELECT COUNT(prebatch) AS totalRows FROM wm_prebatch where DATEDIFF(EffectiveDate, Now()) >= 0 ';
	if (IsEffe) {
		sql += 'and timestampDiff(DAY, EffectiveDate, Now()) <= 0 ';
	}
	if (comp) {
		sql += 'and comp = ? ';
		param.push(comp);
	}
	if (preTimeFrom) {
		sql += 'and timestampDiff(DAY, EffectiveDate, ?) <= 0 ';
		param.push(preTimeFrom);
	}
	if (preTimeTo) {
		sql += 'and timestampDiff(DAY, EffectiveDate, ?) >= 0 ';
		param.push(preTimeTo);
	}
	sql += ';';
	mysql_query(sql, param, callback);
};

//列表
module.exports.getpres = function(comp, preTimeFrom, preTimeTo, IsEffe, rowCount,  pageIndex, callback) {
	var param = [];
	var sql = 'SELECT ta.prebatch, ta.BatchNo, ta.comp, tb.compName, ta.PublicDate, ta.EffectiveDate, ta.contact, ta.Phone, ta.Instructions, ta.Num, ifNull(tc.DNum,0) DNum, ta.price, ta.curr ' +
	'FROM wm_prebatch ta ' +
	'LEFT JOIN wm_comp tb on ta.comp = tb.comp ' +
	'LEFT JOIN (SELECT prebatch, COUNT(1) DNum FROM wm_predetail WHERE Stat = 1 GROUP BY prebatch) tc on ta.prebatch = tc.prebatch '+
	'WHERE 1=1 ';
	if (IsEffe) {
		sql += 'and timestampDiff(DAY, ta.EffectiveDate, Now()) <= 0 ';
	}
	if (comp) {
		sql += 'and ta.comp = ? ';
		param.push(comp);
	}
	if (preTimeFrom) {
		sql += 'and timestampDiff(DAY, ta.EffectiveDate, ?) <= 0 ';
		param.push(preTimeFrom);
	}
	if (preTimeTo) {
		sql += 'and timestampDiff(DAY, ta.EffectiveDate, ?) >= 0 ';
		param.push(preTimeTo);
	}
	sql += 'order by ta.prebatch desc ';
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
module.exports.getpre = function(prebatch, user, callback) {
	console.log('prebatch='+prebatch);
	mysql_query('SELECT ta.prebatch, ta.BatchNo, ta.comp, tb.compName, ta.PublicDate, ta.EffectiveDate, ta.contact, ta.Phone, ta.Instructions, ta.Num, ifNull(tc.Lcount,0) Lcount, ta.price, ta.curr ' +
	'FROM wm_prebatch ta ' +
	'LEFT JOIN wm_comp tb on ta.comp = tb.comp ' +
	'LEFT JOIN (SELECT prebatch, COUNT(1) Lcount FROM wm_predetail WHERE Cuser = ? group by prebatch) tc on ta.prebatch = tc.prebatch '+
	'WHERE ta.prebatch=? ;', [user,prebatch], callback);
};

//公司剩余领取数
module.exports.getqnum = function(prebatch, Cuser, callback) {
	mysql_query('SELECT COUNT(1) C from wm_predetail ' +
	'where prebatch = ? AND Cuser =?;',
	[prebatch,Cuser], callback);
};

//领取
module.exports.getq = function(prebatch, Cuser, callback) {
	mysql_query('SELECT min(predetail) predetail from wm_predetail where prebatch = ? and Stat in (0,1);',[prebatch],function(err, resDet){
		mysql_query('UPDATE wm_predetail SET Cuser = ?, Stat=2, GDatetime=NOW() ' +
		'where predetail =?;', [Cuser,resDet[0].predetail],callback);
	});
};

//定时过期
module.exports.batchgStatGQ = function(callback) {
	mysql_query('UPDATE wm_predetail SET stat = 4 WHERE prebatch in (SELECT prebatch from wm_prebatch where  timestampDiff(DAY, EffectiveDate, NOW()) >0) and stat in (0,1,2);', [], callback);
};
