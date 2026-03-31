'use strict';

var mysql_query = require('../mysql/mysql_query');

//验证存在性
module.exports.existsevaluation = function(EType, ID, callback) {
	mysql_query('SELECT 1 FROM wm_evaluation WHERE EType=? AND ID=?;', [EType, ID], callback);
};

//新建
module.exports.newevaluation = function(user, senduser, EType, ID, anonymous, ServicesResult, PriceResult, Remark, callback) {
	console.log('user='+user);
	mysql_query('INSERT INTO wm_evaluation (user, senduser, EType, ID, anonymous, ServicesResult, PriceResult, Remark, TotalResult, createtime) ' +
		'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, Now()); ',
		[user, senduser, EType, ID, anonymous, ServicesResult, PriceResult, Remark, parseInt(ServicesResult)+parseInt(PriceResult)], 
		function(err, result) {
			console.log('err=' + err);
			console.log('result=' + result);
			console.log('ServicesResult=' + ServicesResult);
			console.log('PriceResult=' + PriceResult);
			console.log('user=' + user);
		 	if (!err) {
				// mysql_query('SELECT 1 FROM wm_evaluationStat WHERE user = ? ', [user], function(err,
				// 	resultexist) {
				// 	if (resultexist.length > 0) {
				// 		console.log(1111111111);
				// 		mysql_query(
				// 			'UPDATE wm_evaluationStat SET TotalResult = IFNULL(TotalResult,0) + ?, TotalServicesResult = IFNULL(TotalServicesResult,0) + ?, TotalPriceResult = IFNULL(TotalPriceResult,0) + ?, '+
				// 			'times = IFNULL(times,0) + 1, AvgResult=(IFNULL(TotalResult,0))/(IFNULL(times,1)),AvgServicesResult=(IFNULL(TotalServicesResult,0))/(IFNULL(times,1)),AvgPriceResult=(IFNULL(TotalPriceResult,0))/(IFNULL(times,1))  WHERE user = ?; ',
				// 			[parseInt(ServicesResult)+parseInt(PriceResult), parseInt(ServicesResult),parseInt(PriceResult), user]);
				// 	} else {
				// 		console.log(22222222222);
				// 		mysql_query(
				// 			'INSERT wm_evaluationStat (user, TotalResult, TotalServicesResult, TotalPriceResult, times, AvgResult, AvgServicesResult, AvgPriceResult) VALUES (?, ?, 1, ?);',
				// 			[user,parseInt(ServicesResult)+parseInt(PriceResult),parseInt(ServicesResult),parseInt(PriceResult),parseInt(ServicesResult)+parseInt(PriceResult),parseInt(ServicesResult),parseInt(PriceResult)]);
				// 	}
				// });
		// 		console.log('EType=' + EType);
		// 		console.log('ID=' + ID);
				if (EType == 'SF') {
					mysql_query('UPDATE wm_guar SET IsEv = 1 WHERE guar = ?; ', [ID], callback(0, result.insertId));
				} else if (EType == 'YJ') {
					mysql_query('UPDATE wm_advantagechat SET IsEv = 1 WHERE advantagechat = ?; ', [ID],
						callback(0, result.insertId));
				} else if (EType == 'FW') {
					mysql_query('UPDATE wm_contchat SET IsEv = 1 WHERE contchat = ?; ', [ID], callback(0, result.insertId));
				} else if (EType == 'VIP') {
					mysql_query('UPDATE wm_userchat SET IsEv = 1 WHERE userchat = ?; ', [ID], callback(0, result.insertId));
				} else if (EType == 'SCW') {
					mysql_query('UPDATE wm_simpcabDisp SET IsEv = 1 WHERE simpcabDisp = ?; ', [ID], callback(0,result.insertId));
				} else if (EType == 'SEN') {
					mysql_query('UPDATE wm_simpenqu SET IsEv = 1 WHERE simprepl = ?; ', [ID], callback(0, result.insertId));
				} else if (EType == 'XH') {
					mysql_query('UPDATE wm_spotgoods SET IsEv = 1 WHERE spotgoods = ?; ', [ID], callback(0,result.insertId));
				} else if (EType == 'ONE') {
					mysql_query('UPDATE wm_oneByone SET IsEv = 1 WHERE oneByone = ?; ', [ID], callback(0, result.insertId));
				} else {
					callback(1);
				}
			} else {
				callback(1);
			}
		});
};

//修改
module.exports.editevaluation = function(evaluation, user, anonymous, ServicesResult, PriceResult, Remark, callback) {
	console.log('evaluation='+evaluation);
	console.log('user='+user);
	console.log('anonymous='+anonymous);
	console.log('ServicesResult='+ServicesResult);
	console.log('PriceResult='+PriceResult);
	console.log('Remark='+Remark);
	mysql_query('Update wm_evaluation  set ServicesResult=?, PriceResult=?, Remark=?, TotalResult=?, anonymous=?, Edit=0 where evaluation=? and Edit=1; ' ,
		[ServicesResult, PriceResult, Remark, parseInt(ServicesResult)+parseInt(PriceResult), anonymous, evaluation], 
		 function(err, result) {
		 	// console.log('result=' + JSON.stringify(result));
		 	 if (!err&&result.affectedRows>0) {
				// mysql_query('SELECT 1 FROM wm_evaluationStat WHERE user = ? ', [user], function(err,
				// 	resultexist) {
				// 	if (resultexist.length > 0) {
				// 		mysql_query(
				// 			'UPDATE wm_evaluationStat SET TotalResult = IFNULL(TotalResult,0) + ?, TotalServicesResult = IFNULL(TotalServicesResult,0) + ?, TotalPriceResult = IFNULL(TotalPriceResult,0) + ?, '+
				// 			'times = IFNULL(times,0) + 1, AvgResult=(IFNULL(TotalResult,0))/(IFNULL(times,1)),AvgServicesResult=(IFNULL(TotalServicesResult,0))/(IFNULL(times,1)),AvgPriceResult=(IFNULL(TotalPriceResult,0))/(IFNULL(times,1))  WHERE user = ?; ',
				// 			[parseInt(ServicesResult)+parseInt(PriceResult), parseInt(ServicesResult),parseInt(PriceResult), user]);
				// 	} else {
				// 		mysql_query(
				// 			'INSERT wm_evaluationStat (user, TotalResult, TotalServicesResult, TotalPriceResult, times, AvgResult, AvgServicesResult, AvgPriceResult) VALUES (?, ?, 1, ?);',
				// 			[user,parseInt(ServicesResult)+parseInt(PriceResult),parseInt(ServicesResult),parseInt(PriceResult),parseInt(ServicesResult)+parseInt(PriceResult),parseInt(ServicesResult),parseInt(PriceResult)]);
				// 	}
				// });
				callback(0);
			} else {
				callback(1);
			}
		});
};

//详情
/* 'SELECT user, SUM(IFNULL(good,0)) good,  SUM(IFNULL(middle ,0)) middle,  SUM(IFNULL(bad,0)) bad, SUM(IFNULL(recetimes,0)) recetimes, SUM(IFNULL(Paytimes,0)) Paytimes, SUM(IFNULL(resshut,0)) resshut, SUM(IFNULL(reqshut,0)) reqshut FROM (   ' +
    'SELECT user,IFNULL(good,0) good ,IFNULL(middle ,0) middle, IFNULL(bad,0) bad, IFNULL(recetimes,0) recetimes, IFNULL(Paytimes,0) Paytimes, IFNULL(resshut,0) as resshut, IFNULL(reqshut,0) as reqshut FROM wm_evaluationbase WHERE enable =1 AND user = ?  ' +
    'UNION ALL SELECT user, 1 as good, 0 as middle, 0 as bad, 0 as recetimes, 0 as Paytimes, 0 as resshut, 0 as reqshut FROM wm_evaluation where IFNULL(Hide,0) = 0 AND Result = 1 AND user = ?  ' +
    'UNION ALL SELECT user, 0 as good, 1 as middle, 0 as bad, 0 as recetimes, 0 as Paytimes, 0 as resshut, 0 as reqshut FROM wm_evaluation where IFNULL(Hide,0) = 0 AND Result = 0 AND user = ? ' +
    'UNION ALL SELECT user, 0 as good, 0 as middle, 1 as bad, 0 as recetimes, 0 as Paytimes, 0 as resshut, 0 as reqshut FROM wm_evaluation where IFNULL(Hide,0) = 0 AND Result = -1 AND user = ? ' +
    'UNION ALL SELECT user, 0 as good, 0 as middle, 0 as bad, recetimes, 0 as Paytimes, 0 as resshut, 0 as reqshut FROM (SELECT receUser user, count(1) recetimes FROM wm_guar where stat in (10,30,40) and receUser = ? GROUP BY user ) M ' +
    'UNION ALL SELECT user, 0 as good, 0 as middle, 0 as bad, 0 as recetimes, Paytimes, 0 as resshut, 0 as reqshut FROM (SELECT payUser user, count(1) paytimes FROM wm_guar where stat in (10,30,40) and payUser = ? GROUP BY user ) N ' +
    'UNION ALL SELECT user, 0 as good, 0 as middle, 0 as bad, 0 as recetimes, 0 as Paytimes, resshut, 0 as reqshut FROM (SELECT resUser user, count(1) resshut from wm_cabDisp where resUser = ? AND shutUser = ? GROUP BY user ) P ' +
    'UNION ALL SELECT user, 0 as good, 0 as middle, 0 as bad, 0 as recetimes, 0 as Paytimes, 0 as resshut, reqshut FROM (SELECT reqUser user, count(1) reqshut from wm_cabDisp where reqUser = ? AND shutUser = ? GROUP BY user ) Q ' +    
    'UNION ALL SELECT ?, 0 as good, 0 as middle, 0 as bad, 0 as recetimes, 0 AS Paytimes ' +
    ') G GROUP BY user;' */
/*'SELECT user, good, middle, bad, times, recetimes, Paytimes, resshut, reqshut FROM wm_evaluationStat WHERE user = ? '+
  					'UNION ALL SELECT ?, 0 as good, 0 as middle, 0 as bad, 0 as times, 0 as recetimes, 0 as Paytimes,  0 as resshut, 0 as reqshut; '*/
module.exports.getevaluationStat = function(user, callback) {
	console.log('user=' + user);
	var param = [];
	var sql =
		'SELECT A.user,  IFNULL(G.good,0)+IFNULL(E.good,0) good, IFNULL(G.middle,0)+IFNULL(E.middle,0) middle, ' +
		'IFNULL(G.bad,0)+IFNULL(E.bad,0) bad, IFNULL(G.times,0)+IFNULL(E.good,0)+IFNULL(E.middle,0)+IFNULL(E.bad,0) times, IFNULL(G.recetimes,0)+IFNULL(E.recetimes,0) recetimes, ' +
		'IFNULL(G.Paytimes,0)+IFNULL(E.Paytimes,0) Paytimes, IFNULL(G.resshut,0) resshut, IFNULL(G.reqshut,0) reqshut, ' +
		'IFNULL(tt.DIFFMINUTE,0) diffm, IFNULL(G.repl,0) repl, IFNULL(G.unrepl,0) unrepl,  CONCAT(IFNULL(G.repl,0) , \'/\', IFNULL(G.unrepl,0)) rerate ' +
		'FROM wm_user A ' +
		'LEFT JOIN wm_evaluationStat G on A.user = G.user ' +
		'LEFT JOIN wm_evaluationbase E on E.user = A.user ' +
		'LEFT JOIN (select reci, AVG(DIFFMINUTE) DIFFMINUTE from ( ' +
		'SELECT tb.enqu,ta.reci,tb.enquTime,ta.replTime, TIMESTAMPDIFF(MINUTE,tb.enquTime,ta.replTime) AS DIFFMINUTE FROM wm_repl ta ' +
		'LEFT JOIN wm_enqu tb on ta.enqu = tb.enqu where ta.replTime is not NULL ) N GROUP BY reci) tt on tt.reci = G.user ' +
		'WHERE (A.user = ? ) ';
	param.push(user);
	mysql_query(sql, [user], callback);
};

module.exports.getevaluationCreate = function(callback) {
	var sql = '';
	sql = 'DELETE FROM wm_evaluationStat; ';
	mysql_query(sql, [], function(err, result) {
		sql =
			'INSERT INTO wm_evaluationStat (user, good, middle, bad, times, recetimes, Paytimes, resshut, reqshut, unrepl, repl) ' +
			'SELECT user, SUM(IFNULL(good,0)) good,  SUM(IFNULL(middle ,0)) middle,  SUM(IFNULL(bad,0)) bad, SUM(IFNULL(good,0)+IFNULL(middle ,0)+IFNULL(bad,0)) times, SUM(IFNULL(enqurecetimes,0)) enqurecetimes, SUM(IFNULL(cabrecetimes,0)) cabrecetimes, SUM(IFNULL(enquPaytimes,0)) enquPaytimes, SUM(IFNULL(cabPaytimes,0)) cabPaytimes, SUM(IFNULL(resshut,0)) resshut, SUM(IFNULL(reqshut,0)) reqshut, SUM(IFNULL(unrepl,0)) unrepl, SUM(IFNULL(repl,0)) repl FROM (   ' +
			'SELECT user,IFNULL(good,0) good ,IFNULL(middle ,0) middle, IFNULL(bad,0) bad, IFNULL(enqurecetimes,0) enqurecetimes, IFNULL(cabrecetimes,0) cabrecetimes, IFNULL(enquPaytimes,0) enquPaytimes, IFNULL(cabPaytimes,0) cabPaytimes, 0 as resshut, 0 as reqshut, 0 as unrepl, 0 as repl FROM wm_evaluationbase WHERE enable =1 ' +
			'UNION ALL SELECT user, 1 as good, 0 as middle, 0 as bad, 0 as enqurecetimes, 0 as cabrecetimes, 0 as enquPaytimes, 0 as cabPaytimes, 0 as resshut, 0 as reqshut, 0 as unrepl, 0 as repl FROM wm_evaluation where IFNULL(Hide,0) = 0 AND Result = 1   ' +
			'UNION ALL SELECT user, 0 as good, 1 as middle, 0 as bad, 0 as enqurecetimes, 0 as cabrecetimes, 0 as enquPaytimes, 0 as cabPaytimes, 0 as resshut, 0 as reqshut, 0 as unrepl, 0 as repl FROM wm_evaluation where IFNULL(Hide,0) = 0 AND Result = 0  ' +
			'UNION ALL SELECT user, 0 as good, 0 as middle, 1 as bad, 0 as enqurecetimes, 0 as cabrecetimes, 0 as enquPaytimes, 0 as cabPaytimes, 0 as resshut, 0 as reqshut, 0 as unrepl, 0 as repl FROM wm_evaluation where IFNULL(Hide,0) = 0 AND Result = -1  ' +
			'UNION ALL SELECT user, 0 as good, 0 as middle, 0 as bad, enqurecetimes, 0 as cabrecetimes, 0 as enquPaytimes, 0 as cabPaytimes, 0 as resshut, 0 as reqshut, 0 as unrepl, 0 as repl FROM (SELECT tb.repler user, count(1) enqurecetimes FROM wm_simpenqu ta LEFT JOIN wm_simprepl tb ON ta.simprepl = tb.simprepl where ta.IsEv >-1  GROUP BY user ) M ' +
			'UNION ALL SELECT user, 0 as good, 0 as middle, 0 as bad, 0 as enqurecetimes, cabrecetimes, 0 as enquPaytimes, 0 as cabPaytimes, 0 as resshut, 0 as reqshut, 0 as unrepl, 0 as repl FROM (SELECT resUser user, count(1) cabrecetimes FROM wm_simpcabDisp where stat in (10,30) and IsEv >-1 GROUP BY user ) M2 ' +
			'UNION ALL SELECT user, 0 as good, 0 as middle, 0 as bad, 0 as enqurecetimes, 0 as cabrecetimes, enquPaytimes, 0 as cabPaytimes, 0 as resshut, 0 as reqshut, 0 as unrepl, 0 as repl FROM (SELECT enquer user, count(1) enqupaytimes FROM wm_simpenqu where IsEv >-1  GROUP BY user ) N ' +
			'UNION ALL SELECT user, 0 as good, 0 as middle, 0 as bad, 0 as enqurecetimes, 0 as cabrecetimes, 0 as enquPaytimes, cabPaytimes, 0 as resshut, 0 as reqshut, 0 as unrepl, 0 as repl FROM (SELECT reqUser user, count(1) cabpaytimes FROM wm_simpcabDisp where stat in (10,30) and IsEv >-1 GROUP BY user ) N2 ' +
			'UNION ALL SELECT reci as user, 0 as good, 0 as middle, 0 as bad, 0 as enqurecetimes, 0 as cabrecetimes, 0 as enquPaytimes, 0 as cabPaytimes, 0 as resshut, 0 as reqshut, unrepl, 0 as repl FROM (select reci,count(1) unrepl from (SELECT DISTINCT simpenqu enqu,reci FROM wm_simprepl ) H GROUP BY reci) R ' +
			'UNION ALL SELECT reci as user, 0 as good, 0 as middle, 0 as bad, 0 as enqurecetimes, 0 as cabrecetimes, 0 as enquPaytimes, 0 as cabPaytimes, 0 as resshut, 0 as reqshut, 0 as unrepl, repl FROM (select reci,count(1) repl from (SELECT DISTINCT simpenqu enqu,reci FROM wm_simprepl where replTime is not null) H GROUP BY reci) S ' +
			'UNION ALL SELECT 0 as user, 0 as good, 0 as middle, 0 as bad, 0 as enqurecetimes, 0 as cabrecetimes, 0 AS enquPaytimes, 0 as cabPaytimes, 0 as resshut, 0 as reqshut, 0 as unrepl, 0 as repl ' +
			') G GROUP BY user;';
		mysql_query(sql, [], callback);
	});
};

module.exports.getCreateevaluationStat = function(callback) {
	var sql = '';
	sql = 'call UPDATESTATE; ';
	mysql_query(sql, [], callback);
};


//列表行数
module.exports.getevaluationCount = function(user, senduser, callback) {
	var param = [];
	var sql = 'SELECT COUNT(1) AS totalRows FROM wm_evaluation WHERE 1=1 ';
	if (user && user != 0) {
		sql += 'and user = ? ';
		param.push(user);
	}
	if (senduser && senduser != 0) {
		sql += 'and senduser = ? ';
		param.push(senduser);
	}
	sql += ';';
	mysql_query(sql, param, callback);
};

//明细
module.exports.getevaluation = function(rowCount, pageIndex, user, senduser, callback) {
	var param = [];
	var sql = 'SELECT ta.evaluation, ta.user, tb.userAcco, tb.name, tb.compAlia, ' +
		'ta.senduser, tc.userAcco senduserAcco, tc.name sendname, tc.compAlia sendcompAlia, ' +
		'ta.EType, ta.ID, ta.Result, ta.remark, ta.ServicesResult,  ta.ServicesRemark, ta.PriceResult,  ta.PriceRemark,'+
		'ta.Hide, ta.createtime, ta.anonymous ' +
		'FROM wm_evaluation ta ' +
		'LEFT JOIN wm_user tb on ta.user = tb.user ' +
		'LEFT JOIN wm_user tc on ta.senduser = tc.user ' +
		'WHERE 1=1 ';
	if (user && user != 0) {
		sql += 'and ta.user = ? ';
		param.push(user);
	}
	if (senduser && senduser != 0) {
		sql += 'and ta.senduser = ? ';
		param.push(senduser);
	}
	sql += 'ORDER BY ta.evaluation desc ';
	if (rowCount && rowCount != 0) {
		sql += 'LIMIT ?, ? ';
		if (!pageIndex) {
			pageIndex = 1;
		}
		param.push((pageIndex - 1) * rowCount);
		param.push(parseInt(rowCount));
	}
	sql += ';';
	mysql_query(sql, param, callback);
};

module.exports.checkIsGift = function(user, callback) {
	mysql_query('select IFNULL(IsMGift,0) IsMGift, tb.wxtoken from wm_comp ta ' +
		'inner join wm_user tb on ta.comp = tb.comp ' +
		'where tb.user = ?;',
		[user], callback);
};

module.exports.updatemoney = function(evaluation, money, callback) {
	mysql_query('update wm_evaluation set money = ? ' +
		'where evaluation = ?;',
		[money, evaluation], callback);
};

module.exports.statByuser = function(user,serv,servOpti,depaPort,destPort,port, callback) {
	console.log('user='+user);console.log('serv='+serv);console.log('servOpti='+servOpti);
	console.log('depaPort='+depaPort);console.log('destPort='+destPort);console.log('port='+port);
	var sql =
		'select ta.user, ta.CusTimes, tb.Payment, ta.labe, IFNULL(tb.warn,0) warn, IFNULL(tc.times,0)+IFNULL(tf.times,0) times,'+
		'ROUND( (IFNULL(tc.AvgServicesResult,0)*IFNULL(tc.times,0)+IFNULL(tc.AvgPriceResult,0)*IFNULL(tc.times,0)+IFNULL(tf.AvgServicesResult,0)*IFNULL(tf.times,0)+IFNULL(tf.AvgPriceResult,0)*IFNULL(tf.times,0) )/(IFNULL(tc.times,0)+IFNULL(tf.times,0)),2 ) AvgResult, '+
		'ROUND( (IFNULL(tc.AvgServicesResult,0)*IFNULL(tc.times,0)+IFNULL(tf.AvgServicesResult,0)*IFNULL(tf.times,0))/(IFNULL(tc.times,0)+IFNULL(tf.times,0)),2 ) AvgServicesResult, '+
		'ROUND( (IFNULL(tc.AvgPriceResult,0)*IFNULL(tc.times,0)+IFNULL(tf.AvgPriceResult,0)*IFNULL(tf.times,0))/(IFNULL(tc.times,0)+IFNULL(tf.times,0)),2 ) AvgPriceResult, ' +
		'IFNULL(tc.cabdefault,0) cabdefault, IFNULL(tc.pricedefault,0) pricedefault, IFNULL(tc.trandefault,0) trandefault, IFNULL(tc.paydefault,0) paydefault, IFNULL(tc.destdefault,0) destdefault, ' +
		'IFNULL(tc.enqupublic,0) enqupublic, IFNULL(tc.enquZB,0) enquZB, IFNULL(tc.enquZBEV,0) enquZBEV, IFNULL(tc.enquRev,0) enquRev, IFNULL(tc.enquRepl,0) enquRepl, IFNULL(tc.enquReplEV,0) enquReplEV, ' +
		'IFNULL(tc.cabpublic,0) cabpublic, IFNULL(tc.cabSell,0) cabSell, IFNULL(tc.cabSellEV,0) cabSellEV, IFNULL(tc.cabBuy,0) cabBuy, IFNULL(tc.cabBuyEV,0) cabBuyEV, IFNULL(td.receorders,0)+IFNULL(tf.enqurecetimes,0) receorders, '+
		'IFNULL(td.dealorders,0)+IFNULL(tf.enquPaytimes,0) dealorders, IFNULL(te.receorders,0) itemreceorders, IFNULL(te.dealorders,0) itemdealorders from wm_user ta ' +
		'LEFT JOIN wm_comp tb on ta.comp = tb.comp ' +
		'LEFT JOIN wm_evaluationStat tc on ta.user = tc.user ' +
		'LEFT JOIN wm_evaluationbase tf on ta.user = tf.user and IFNULL(tf.enable,0) = 1 ' +
		'LEFT JOIN (select user, sum(IFNULL(receorders,0)) receorders, sum(IFNULL(dealorders,0)) dealorders from wm_EvalClassStat where user =? group by user) td on ta.user = td.user ' +
		'LEFT JOIN wm_EvalClassStat te ON te.user=? AND te.serv=? AND te.servOpti=? AND te.depaPort=? AND te.destPort=? AND te.port=? AND ?>0 '+
		'WHERE ta.user = ?;';
	mysql_query(sql, [user,user,serv,servOpti,depaPort,destPort,port,serv,user], callback);
}

//列表行数
module.exports.getevaluationitemCount = function(user, senduser, ID, callback) {
	var param = [];
	var sql = 'SELECT COUNT(1) AS totalRows FROM wm_evaluation ta ' +
		'LEFT JOIN wm_user tb on ta.user = tb.user ' +
		'LEFT JOIN wm_user tc on ta.senduser = tc.user ' +
		'WHERE IFNULL(ta.Hide,0)=0 AND ta.user=? ';
		param.push(user);
	// if (user) {
	// 	sql += 'AND ta.user=? ';
	// 	param.push(user);
	// }
	if (senduser) {
		sql += 'AND ta.senduser=? ';
		param.push(senduser);
	}
	if (ID && ID != 0) {
		sql += 'AND ta.ID = ? ';
		param.push(ID);
	}
	sql += ';';
	mysql_query(sql, param, callback);
};

//明细
module.exports.getevaluationitem = function(rowCount, pageIndex, user, senduser, ID, callback) {
	var param = [];
	var sql = 'SELECT ta.evaluation, ta.user, tb.userAcco, tb.name, tb.compAlia, ta.EType, ta.ID, ' +
		'ta.senduser, tc.userAcco senduserAcco, tc.name sendname, tc.compAlia sendcompAlia, tc.headlogostr sendheadlogostr, ' +
		'ta.ServicesResult, ta.PriceResult, IFNULL(ta.TotalResult,0) TotalResult, ta.Result, ta.money, ta.Remark, ta.Hide, ta.createtime, ta.anonymous ' +
		'FROM wm_evaluation ta ' +
		'LEFT JOIN v_user tb on ta.user = tb.user ' +
		'LEFT JOIN v_user tc on ta.senduser = tc.user ' +
		'WHERE IFNULL(ta.Hide,0)=0 AND ta.user=? ';
		param.push(user);
	// if (user) {
	// 	sql += 'AND ta.user=? ';
	// 	param.push(user);
	// }
	if (senduser) {
		sql += 'AND ta.senduser=? ';
		param.push(senduser);
	}
	if (ID && ID != 0) {
		sql += 'AND ta.ID = ? ';
		param.push(ID);
	}
	sql += 'ORDER BY ta.evaluation desc ';
	if (rowCount && rowCount != 0) {
		sql += 'LIMIT ?, ? ';
		if (!pageIndex) {
			pageIndex = 1;
		}
		param.push((pageIndex - 1) * rowCount);
		param.push(parseInt(rowCount));
	}
	sql += ';';
	mysql_query(sql, param, callback);
};

module.exports.existsCount = function(user, serv, servOpti, depaPort, destPort, port, callback) {
	console.log('user='+user);
	console.log('serv='+serv);
	console.log('servOpti='+servOpti);
	console.log('depaPort='+depaPort);
	console.log('destPort='+destPort);
	console.log('port='+port);
	mysql_query('SELECT count(1) EvalClassStat FROM wm_EvalClassStat WHERE user = ? AND serv = ? AND servOpti=? AND depaPort=? AND destPort=? AND port=?;', [user, serv, servOpti, depaPort, destPort, port], callback);
};

//新建基数
module.exports.newEvalClassStat = function(user, serv, servOpti, depaPort, destPort, port, enqucount, receorders, dealorders, callback) {
	mysql_query('INSERT INTO wm_EvalClassStat (user, serv, servOpti, depaPort, destPort, port, enqucount, receorders, dealorders) ' +
	'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?); ',
	[user, serv, servOpti, depaPort, destPort, port, enqucount, receorders, dealorders], callback);
};

module.exports.EditreceEvalClassStat = function(user, serv, servOpti, depaPort, destPort, port, callback) {
	mysql_query('UPDATE wm_EvalClassStat  SET receorders = receorders + 1 '+
	'WHERE user = ? AND serv = ? AND servOpti = ? AND depaPort = ? AND destPort = ? AND port = ?; ',
	[user, serv, servOpti, depaPort, destPort, port], callback);
};

module.exports.EditdealEvalClassStat = function(user, serv, servOpti, depaPort, destPort, port, callback) {
	mysql_query('UPDATE wm_EvalClassStat  SET dealorders = dealorders + 1 '+
	'WHERE user = ? AND serv = ? AND servOpti = ? AND depaPort = ? AND destPort = ? AND port = ?; ',
	[user, serv, servOpti, depaPort, destPort, port], callback);
};

module.exports.EditenquEvalClassStat = function(user, serv, servOpti, depaPort, destPort, port, callback) {
	mysql_query('UPDATE wm_EvalClassStat  SET enqucount = enqucount + 1 '+
	'WHERE user = ? AND serv = ? AND servOpti = ? AND depaPort = ? AND destPort = ? AND port = ?; ',
	[user, serv, servOpti, depaPort, destPort, port], callback);
};

module.exports.getevaluationCountByweek = function(year,callback) {
	var param = [];
	var sql = 'select WEEK(createtime),count(1) Ecount from wm_evaluation YEAR(createtime) = ? GROUP BY WEEK(createtime);';
	param.push(year);
	mysql_query(sql, param, callback);
}

