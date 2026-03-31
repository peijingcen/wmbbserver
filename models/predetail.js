'use strict';

var mysql_query = require('../mysql/mysql_query');

//总行数
module.exports.getpreCount = function(BatchNo, comp, Cuser, Stat, IsEffe, callback) {
	var param = [];
	var sql = 'SELECT COUNT(1) AS totalRows FROM wm_predetail ta ' +
		'INNER JOIN wm_prebatch tb ON ta.prebatch = tb.prebatch ' +
		'LEFT JOIN wm_comp tc on tc.comp = tb.comp ' +
		'LEFT JOIN v_user td on td.user = ta.Cuser ' +
		'LEFT JOIN v_user te on te.user = tc.admi ' +
		'WHERE 1=1 ';
	if (IsEffe==true) {
		sql += 'and timestampDiff(DAY, tb.EffectiveDate, Now()) <= 0 ';
	}
	if (IsEffe==false) {
		sql += 'and timestampDiff(DAY, tb.EffectiveDate, Now()) > 0 ';
	}
	if (comp) {
		sql += 'and td.comp = ? ';
		param.push(comp);
	}
	if (BatchNo) {
		sql += 'and tb.BatchNo = ? ';
		param.push(BatchNo);
	}
	if (Cuser) {
		sql += 'and ta.Cuser = ? ';
		param.push(Cuser);
	}
	if (Stat) {
		sql += 'and ta.Stat = ? ';
		param.push(Stat);
	}
	sql += ';';
	mysql_query(sql, param, callback);
};

//列表
module.exports.getpres = function(BatchNo, comp, Cuser, Stat, IsEffe, rowCount, pageIndex, callback) {
	console.log('IsEffe='+IsEffe);
	var param = [];
	var sql =
		'SELECT ta.predetail,ta.prebatch,tb.BatchNo, ta.`NO`,ta.Stat,ta.bill,tb.comp,tc.compName,te.admiAcco, ' +
		'ta.Cuser,td.userAcco CuserAcco,td.compAlia CcompAlia, IF(timestampDiff(DAY, tb.EffectiveDate, Now())<= 0,1,0) IsEffe, ' +
		'IFNULL(tb.PublicDate,\'\') PublicDate, IFNULL(tb.EffectiveDate,\'\') EffectiveDate, '+
		'tb.Phone, tb.Instructions, tb.Num, tb.price, tb.curr, ta.GDatetime ' +
		'FROM wm_predetail ta ' +
		'INNER JOIN wm_prebatch tb ON ta.prebatch = tb.prebatch ' +
		'LEFT JOIN wm_comp tc on tc.comp = tb.comp ' +
		'LEFT JOIN v_user td on td.user = ta.Cuser ' +
		'LEFT JOIN v_user te on te.user = tc.admi ' +
		'WHERE 1=1 ';
	if (IsEffe=='true') {
		sql += 'and timestampDiff(DAY, tb.EffectiveDate, Now()) <= 0 ';
	}
	if (IsEffe=='false') {
		sql += 'and ((timestampDiff(DAY, tb.EffectiveDate, Now()) > 0 and ta.Stat =2) or (ta.Stat =4)) ';
	}
	if (comp) {
		sql += 'and td.comp = ? ';
		param.push(comp);
	}
	if (BatchNo) {
		sql += 'and tb.BatchNo = ? ';
		param.push(BatchNo);
	}
	if (Cuser) {
		sql += 'and ta.Cuser = ? ';
		param.push(Cuser);
	}
	if (Stat) {
		sql += 'and ta.Stat = ? ';
		param.push(Stat);
	}
	sql += 'order by IFNULL(ta.GDatetime,\'1990-1-1\') desc, ta.predetail desc ';
	if (rowCount && rowCount != '0') {
		sql += 'LIMIT ?, ? ';
		if (!pageIndex || pageIndex == '0') {
			pageIndex = 1;
		}
		param.push((pageIndex - 1) * rowCount);
		param.push(parseInt(rowCount));
	}
	sql += ';';
	console.log(sql);
	mysql_query(sql, param, callback);
};

//详情
module.exports.getpre = function(predetail, callback) {
	mysql_query(
		'SELECT ta.predetail,ta.prebatch,ta.`NO`,ta.Stat,ta.bill, tb.BatchNo, tb.comp,tc.compName,tc.admiAcco, ' +
		'ta.Cuser,td.userAcco CuserAcco,td.compAlia CcompAlia, IFNULL(tb.PublicDate,\'\') PublicDate, IFNULL(tb.EffectiveDate,\'\') EffectiveDate, ' +
		'tb.Phone, tb.Instructions, tb.Num, tb.price, tb.curr ' +
		'FROM wm_predetail ta ' +
		'INNER JOIN wm_prebatch tb ON ta.prebatch = tb.prebatch ' +
		'LEFT JOIN v_user tc on tc.comp = tb.comp ' +
		'LEFT JOIN v_user td on td.user = ta.Cuser ' +
		'WHERE ta.predetail=? ;', [predetail], callback);
};

//修改状态
module.exports.chgStat = function(predetail, stat, callback) {
	// if (stat == 3 || stat == 4) {
	// 	mysql_query('UPDATE wm_predetail SET stat = ?,bill = ? WHERE predetail = ?;', [stat, bill, predetail],
	// 		callback);
	// } else {
	// 	mysql_query('UPDATE wm_predetail SET stat = ? WHERE predetail = ?;', [stat, predetail], callback);
	// }
	console.log('stat='+stat);
	console.log('predetail='+predetail);
	mysql_query('UPDATE wm_predetail SET stat = ? WHERE predetail = ?;', [stat, predetail], callback);
};

//核销
module.exports.chgStatHX = function(predetail, bill, callback) {
	mysql_query('UPDATE wm_predetail SET stat = 3,bill = ? WHERE predetail = ?;', [bill, predetail], callback);
};

//转送
module.exports.chgCuser = function(predetail, Cuser, callback) {
	mysql_query('UPDATE wm_predetail SET Cuser = ?, GDatetime = NOW() WHERE predetail = ?;', [Cuser, predetail],
		callback);
};

//领取
module.exports.getq = function(predetail, Cuser, callback) {
	console.log(predetail, Cuser);
	mysql_query('call GET_PRE(?,?);', [predetail, Cuser], function(err, resDet) {
		if (resDet[0].R = 0) {
			callback(0);
		} else {
			callback(1, '该优惠已经领完，或者你的公司已经领取上限')
		}
	});
};

//过期提示
module.exports.getexpiryreminder = function(callback) { 
	mysql_query(
		'SELECT DAYOFMONTH(NOW()) NDay, DATEDIFF(tb.EffectiveDate, NOW()) expiryDay, '+
		'ta.predetail,ta.prebatch,ta.`NO`,ta.Stat,ta.bill,tb.comp,tb.BatchNo,tc.compAlia, ' +
		'ta.Cuser,td.userAcco CuserAcco,td.compAlia CcompAlia, IFNULL(tb.EffectiveDate,\'2000-1-1\') EffectiveDate,' +
		'tb.Phone, tb.Instructions, tb.Num, tb.price, tb.curr, CONCAT( IF(tb.curr=1,\'￥\',\'$\'),tb.price) currprice, ' +
		'IFNULL(tp.name,\'\') wmbbname, IFNULL(tp.email,\'\') wmbbemail,IFNULL(tp.mobi,\'\') wmbbmobi, IFNULL(tp.QRCodestr,\'\') wmbbQRCodestr ' + 
		'FROM wm_predetail ta ' +
		'INNER JOIN wm_prebatch tb ON ta.prebatch = tb.prebatch ' +
		'LEFT JOIN wm_comp tc on tc.comp = tb.comp ' +
		'LEFT JOIN v_user td on td.user = ta.Cuser ' +
		'LEFT JOIN wm_platUser tp ON tp.platUser = td.WmbbplatUser '+
		'where (DATEDIFF(tb.EffectiveDate, NOW())=90 OR DATEDIFF(tb.EffectiveDate, NOW())=60 OR DATEDIFF(tb.EffectiveDate, NOW())=30 OR DATEDIFF(tb.EffectiveDate, NOW())=15) '+
		'AND DATEDIFF(NOW(), IFNULL(ta.FinalReminderTime,\'2000-1-1\') )>0;'
		, [], callback);
};

module.exports.updateFinalReminder = function (predetail, callback) {
	mysql_query('update wm_predetail set FinalReminderTime=Now() where predetail=?;', [predetail], callback);
};

