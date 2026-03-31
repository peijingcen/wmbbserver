'use strict';
var mysql_query = require('../mysql/mysql_query');

//新建
module.exports.newperscore = function(user, EType, ID, remark, callback) {
	var balance;
	mysql_query('SELECT IFNULL(balance,0) balance FROM wm_perscore where user = ? ORDER BY perscore DESC LIMIT 1;',
		[user],
		function(err, result) {
			if (result.length > 0) {
				balance = result[0].balance;
			} else {
				balance = 0;
			}
			mysql_query('INSERT INTO wm_perscore (user, EType, ID, score, balance, remark, datetime, current) ' +
				'SELECT ?, EType, ?, score, score+?, ?, Now(), 1 FROM wm_scorestandard where EType = ?;',
				[user, ID, balance, remark, EType], 
				function (err,insresult) {
					mysql_query('UPDATE wm_perscore set current=0 where user=? AND perscore<?;',[user,insresult.insertId],callback);
				}
				);
		});
};

//当前个数
module.exports.existperscore = function(user, EType, callback) { 
	mysql_query('select count(1) rcount from wm_perscore where user=? AND EType = ? AND DATEDIFF(NOW(),datetime)=0;', 
	[user, EType], callback);
}

//当天完成数
module.exports.getperscoreBydayByuser = function(user,  callback) { 
	var sql ='SELECT A.user, IFNULL(B.logcount,0) logcount, IFNULL(C.cabcount,0) cabcount, IFNULL(D.dcabcount,0) dcabcount, IFNULL(E.chatcount,0) chatcount, '+ 
				'IFNULL(F.rccount,0) rccount, IFNULL(G.emxcount,0) emxcount, IFNULL(H.sencount,0) sencount, IFNULL(I.dsencount,0) dsencount, IFNULL(J.relcount,0) relcount, '+
				'IFNULL(K.evcount,0) evcount, IFNULL(L.revcount,0) revcount, IFNULL(M.linkcount,0) linkcount, IFNULL(N.jscount,0) jscount, IFNULL(O.rejscount,0) rejscount FROM wm_user A '+
				'LEFT JOIN (SELECT user, IFNULL(count(1),0) logcount FROM wm_perscore WHERE user=? AND EType = \'LOGIN\' AND DATEDIFF(NOW(),datetime)=0) B ON A.user = B.user '+
				'LEFT JOIN (SELECT user, IFNULL(count(1),0) cabcount FROM wm_perscore WHERE user=? AND EType = \'CAB\' AND DATEDIFF(NOW(),datetime)=0) C ON A.user = C.user '+
				'LEFT JOIN (SELECT user, IFNULL(count(1),0) dcabcount FROM wm_perscore WHERE user=? AND EType = \'DCAB\' AND DATEDIFF(NOW(),datetime)=0) D ON A.user = D.user '+
				'LEFT JOIN (SELECT user, IFNULL(count(1),0) chatcount FROM wm_perscore WHERE user=? AND EType = \'CHAT\' AND DATEDIFF(NOW(),datetime)=0) E ON A.user = E.user '+
				'LEFT JOIN (SELECT user, IFNULL(count(1),0) rccount FROM wm_perscore WHERE user=? AND EType = \'RC\' AND DATEDIFF(NOW(),datetime)=0) F ON A.user = F.user '+
				'LEFT JOIN (SELECT user, IFNULL(count(1),0) emxcount FROM wm_perscore WHERE user=? AND EType = \'EMX\' AND DATEDIFF(NOW(),datetime)=0) G ON A.user = G.user '+
				'LEFT JOIN (SELECT user, IFNULL(count(1),0) sencount FROM wm_perscore WHERE user=? AND EType = \'SEN\' AND DATEDIFF(NOW(),datetime)=0) H ON A.user = H.user '+
				'LEFT JOIN (SELECT user, IFNULL(count(1),0) dsencount FROM wm_perscore WHERE user=? AND EType = \'DSEN\' AND DATEDIFF(NOW(),datetime)=0) I ON A.user = I.user '+
				'LEFT JOIN (SELECT user, IFNULL(count(1),0) relcount FROM wm_perscore WHERE user=? AND EType = \'REL\' AND DATEDIFF(NOW(),datetime)=0) J ON A.user = J.user '+
				'LEFT JOIN (SELECT user, IFNULL(count(1),0) evcount FROM wm_perscore WHERE user=? AND EType = \'EV\' AND DATEDIFF(NOW(),datetime)=0) K ON A.user = K.user '+
				'LEFT JOIN (SELECT user, IFNULL(count(1),0) revcount FROM wm_perscore WHERE user=? AND EType = \'REV\' AND DATEDIFF(NOW(),datetime)=0) L ON A.user = L.user '+	
				'LEFT JOIN (SELECT user, IFNULL(count(1),0) linkcount FROM wm_perscore WHERE user=? AND EType = \'LINK\' AND DATEDIFF(NOW(),datetime)=0) M ON A.user = M.user '+
				'LEFT JOIN (SELECT user, IFNULL(count(1),0) jscount FROM wm_perscore WHERE user=? AND EType = \'SENJS\' AND DATEDIFF(NOW(),datetime)=0) N ON A.user = N.user '+
				'LEFT JOIN (SELECT user, IFNULL(count(1),0) rejscount FROM wm_perscore WHERE user=? AND EType = \'REJS\' AND DATEDIFF(NOW(),datetime)=0) O ON A.user = O.user '+
				'WHERE A.user = ?;'; 
	mysql_query(sql ,[user,user,user,user,user,user,user,user,user,user,user,user,user,user,user], callback);
}


//积分换钱
module.exports.changeperscore = function(user, EType, ID, score, amount, remark, callback) {
	var balance;
	mysql_query('SELECT IFNULL(balance,0) balance FROM wm_perscore where user = ? ORDER BY perscore DESC LIMIT 1;',
		[user],
		function(err, result) {
			if (result.length > 0) {
				balance = result[0].balance;
				if (balance > score) {
					mysql_query('INSERT INTO wm_perscore (user, EType, ID, score, balance, remark, datetime) ' +
						'VALUES (?, ?, ?, ?, ?, ?, Now());',
						[user, EType, ID, 0 - score, balance - score, remark],
						function(err, scoreresult) {
							mysql_query(
								'INSERT INTO wm_cabDepoDet (`user`, ID, cabType, curr, amount, creatTime, labe) ' +
								'VALUES( ?, ?, 11, 1, ?, NOW(), ?);',
								[user, scoreresult.insertId, amount, remark],
								function(err, resDet) {
									if (err) {
										callback(1, '更改失败。')
									} else {
										callback(0)
									}
								});
						});
				}
			} else {
				callback(1, '余额不足');
			}
		});
};


//获取积分
module.exports.getperscorebyType = function(EType, callback) {
	mysql_query('SELECT score FROM wm_scorestandard where EType = ? limit 1; ', [EType], callback)
};

//列表记录数
module.exports.getperscoresCount = function(user, EType, TimeFrom, TimeTo, callback) {
	var param = [];
	var sql = 'SELECT count(1) as totalRows ' +
		'FROM wm_perscore ta ' +
		'where 1 = 1 ';
	if (user) {
		sql += 'and ta.user = ? ';
		param.push(user);
	}
	if (EType) {
		sql += 'and ta.EType = ? ';
		param.push(EType);
	}
	if (TimeFrom) {
		sql += 'and ta.creatTime >= ? ';
		param.push(TimeFrom);
	}
	if (TimeTo) {
		sql += 'and timestampDiff(DAY, ta.creatTime, ?) >= 0 ';
		param.push(TimeTo);
	}

	sql += ';';

	mysql_query(sql, param, callback);
};

//列表
module.exports.getperscores = function(rowCount, pageIndex, user, EType, TimeFrom, TimeTo, callback) {
	var param = [];
	var sql =
		'SELECT ta.user, tb.userAcco, tc.compAlia, tb.name, ta.EType, ts.remark, ta.ID, ta.score, ta.balance, ta.remark, ta.datetime ' +
		'FROM wm_perscore ta ' +
		'LEFT JOIN wm_scorestandard ts ON ta.EType = ts.EType '+
		'LEFT JOIN wm_user tb ON ta.user = tb.user ' +
		'LEFT JOIN wm_comp tc ON tc.comp = tb.comp ' +
		'where 1=1 ';
	if (user) {
		sql += 'and ta.user = ? ';
		param.push(user);
	}
	if (EType) {
		sql += 'and ta.EType = ? ';
		param.push(EType);
	}
	if (TimeFrom) {
		sql += 'and ta.datetime >= ? ';
		param.push(TimeFrom);
	}
	if (TimeTo) {
		sql += 'and timestampDiff(DAY, ta.datetime, ?) >= 0 ';
		param.push(TimeTo);
	}
	sql += 'ORDER BY ta.perscore desc ';
	if (rowCount) {
		sql += 'limit ?, ? ';
		param.push((pageIndex - 1) * rowCount);
		param.push(parseInt(rowCount));
	}
	sql += ';';

	mysql_query(sql, param, callback);
};

module.exports.newvisilink = function(user, url, callback) {
	mysql_query('insert into wm_linkList  (user,url,visidatetime ) values (?,?,Now());',
	[user, url], callback);	
}

//当前个数
module.exports.existvisilink = function(user, url, callback) { 
	mysql_query('select count(1) rcount from wm_linkList where user=? AND url = ? AND DATEDIFF(NOW(),visidatetime)=0;', 
	[user, url], callback);
}

