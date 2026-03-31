'use strict';

var mysql_query = require('../mysql/mysql_query');

//列表行数 收款人
module.exports.getGuarReceCount = function(userName, serv, payUser, receUser, expiTime, guar, stat, blacklist,
callback) {
	var param = [];
	var sql = 'SELECT COUNT(1) AS totalRows FROM wm_guar ta ' +
		'LEFT JOIN wm_user tb ON ta.payUser = tb.`user` ' +
		'LEFT JOIN (SELECT 1 blacklist, -1 `user`, comp, MIN(startTime) startTime FROM wm_blacklist ' +
		'WHERE TIMESTAMPDIFF(SECOND,startTime,NOW()) > 0 AND TIMESTAMPDIFF(SECOND,expiTime,NOW()) < 0 AND listType = 2 ' +
		'AND comp > 0 GROUP BY comp UNION SELECT 1 blacklist, `user`, -1 comp, MIN(startTime) startTime FROM wm_blacklist ' +
		'WHERE TIMESTAMPDIFF(SECOND,startTime,NOW()) > 0 AND TIMESTAMPDIFF(SECOND,expiTime,NOW()) < 0 AND listType = 2 ' +
		'AND (comp = 0 OR comp IS NULL) GROUP BY `user`) td ON (ta.payComp = td.comp AND ta.payComp > 0) OR ta.payUser = td.`user` ' +
		'LEFT JOIN wm_comp te ON ta.receComp = te.comp ' +
		'LEFT JOIN wm_user tf ON ta.receUser = tf.`user` ' +
		'LEFT JOIN wm_user tg ON te.admi = tg.`user` AND tg.comp = te.comp ' +
		'LEFT JOIN wm_user th ON ta.receccto = th.`user` ' +
		'LEFT JOIN wm_VIP tk on (ta.payUser = tk.user OR (ta.payComp > 0 AND ta.payComp = tk.comp)) AND tk.checked = 1 ' +
		'AND now() >= tk.startTime AND timestampDiff(DAY, now(), tk.endTime) >= 0 ' +
		'AND tk.memb IN (select max(memb) memb  from wm_VIP where checked = 1 GROUP BY comp ) ' +
		'AND DATEDIFF(NOW(),tk.startTime) >=0 and DATEDIFF(NOW(),tk.endTime) <=0 ' +
		'WHERE (tf.userAcco = ? OR (tf.mobi = ? AND tf.mobiBind = 1) OR tg.userAcco = ? OR (tg.mobi = ? AND tg.mobiBind = 1) OR th.userAcco = ? OR (th.mobi = ? AND th.mobiBind = 1)) ';
	param.push(userName, userName, userName, userName, userName, userName);
	if (serv && serv != '0') {
		sql += 'AND ta.serv = ? ';
		param.push(serv);
	}
	if (payUser) {
		sql += 'AND (tb.userAcco = ? OR (tb.mobi = ? AND tb.mobiBind = 1)) ';
		param.push(payUser, payUser);
	}
	if (receUser && receUser != '0') {
		sql += 'AND ta.receUser = ? ';
		param.push(receUser);
	}
	if (expiTime) {
		sql += 'AND DATEDIFF(?, ta.expiTime) <= 0 ';
		param.push(expiTime);
	}
	if (guar && guar != '0') {
		sql += 'AND ta.guar = ? ';
		param.push(guar);
	}
	if (stat && stat != '0') {
		sql += 'AND ta.stat = ? ';
		param.push(stat);
	}
	if (blacklist && blacklist != '0' && blacklist != 'false') {
		sql += 'AND td.blacklist = 1 ';
	}
	sql += ';';
	mysql_query(sql, param, callback);
};

//列表收款人
module.exports.getGuarReces = function(userName, serv, payUser, receUser, expiTime, guar, stat, blacklist, rowCount,
	pageIndex, callback) {
	var param = [];
	var sql =
		'SELECT ta.guar, ta.payUser, tb.`name` payUserName, tc.compAlia payCompAlia, te.compAlia receCompAlia, ' +
		'ta.payCel, ta.receCel, ta.stat, ta.certStat,  ta.IsEv, td.blacklist, tk.checked payUserVip, tl.evaluation, ' +
		'ta.guarserv, tgs.servName guarservName, ta.guardepaport, concat(tpa.portName,\'/\',tpa.chsName) guardepaPortName, ta.guardestport, concat(tst.portName,\'/\',tst.chsName) guardestPortName, ' +
		'ta.receccto, ta.payccto FROM wm_guar ta ' +
		'LEFT JOIN wm_user tb ON ta.payUser = tb.`user` ' +
		'LEFT JOIN wm_comp tc ON tb.comp = tc.comp ' +
		'LEFT JOIN wm_serv tgs ON ta.guarserv = tgs.serv ' +
		'LEFT JOIN wm_port tpa ON ta.guardepaport = tpa.port ' +
		'LEFT JOIN wm_port tst ON ta.guardestport = tst.port ' +
		'LEFT JOIN (select evaluation, ID from wm_evaluation where Etype = \'SF\') tl ON tl.ID = ta.guar ' +
		'LEFT JOIN (SELECT 1 blacklist, -1 `user`, comp, MIN(startTime) startTime FROM wm_blacklist ' +
		'WHERE TIMESTAMPDIFF(SECOND,startTime,NOW()) > 0 AND TIMESTAMPDIFF(SECOND,expiTime,NOW()) < 0 AND listType = 2 ' +
		'AND comp > 0 GROUP BY comp UNION SELECT 1 blacklist, `user`, -1 comp, MIN(startTime) startTime FROM wm_blacklist ' +
		'WHERE TIMESTAMPDIFF(SECOND,startTime,NOW()) > 0 AND TIMESTAMPDIFF(SECOND,expiTime,NOW()) < 0 AND listType = 2 ' +
		'AND (comp = 0 OR comp IS NULL) GROUP BY `user`) td ON (ta.payComp = td.comp AND ta.payComp > 0) OR ta.payUser = td.`user` ' +
		'LEFT JOIN wm_user tf ON ta.receUser = tf.`user` ' +
		'LEFT JOIN wm_comp te ON tf.comp = te.comp ' +
		'LEFT JOIN wm_user tg ON te.admi = tg.`user` AND tg.comp = te.comp ' +
		'LEFT JOIN wm_user th ON ta.receccto = th.`user` ' +
		'LEFT JOIN wm_VIP tk on (ta.payUser = tk.user OR (ta.payComp > 0 AND ta.payComp = tk.comp)) AND tk.checked = 1 ' +
		'AND now() >= tk.startTime AND timestampDiff(DAY, now(), tk.endTime) >= 0 ' +
		'AND tk.memb IN (select max(memb) memb  from wm_VIP where checked = 1 GROUP BY comp ) ' +
		'AND DATEDIFF(NOW(),tk.startTime) >=0 and DATEDIFF(NOW(),tk.endTime) <=0 ' +
		'WHERE (tf.userAcco = ? OR (tf.mobi = ? AND tf.mobiBind = 1) OR tg.userAcco = ? OR (tg.mobi = ? AND tg.mobiBind = 1) OR th.userAcco = ? OR (th.mobi = ? AND th.mobiBind = 1)) ';

	param.push(userName, userName, userName, userName, userName, userName);
	if (serv && serv != '0') {
		sql += 'AND ta.serv = ? ';
		param.push(serv);
	}
	if (payUser) {
		sql += 'AND (tb.userAcco = ? OR (tb.mobi = ? AND tb.mobiBind = 1)) ';
		param.push(payUser, payUser);
	}
	if (receUser && receUser != '0') {
		sql += 'AND ta.receUser = ? ';
		param.push(receUser);
	}
	if (expiTime) {
		sql += 'AND DATEDIFF(?, ta.expiTime) <= 0 ';
		param.push(expiTime);
	}
	if (guar && guar != '0') {
		sql += 'AND ta.guar = ? ';
		param.push(guar);
	}
	if (stat && stat != '0') {
		sql += 'AND ta.stat = ? ';
		param.push(stat);
	}
	if (blacklist && blacklist != '0' && blacklist != 'false') {
		sql += 'AND td.blacklist = 1 ';
	}
	sql += 'ORDER BY ta.guar DESC ';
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

//列表行数 付款人
module.exports.getGuarPayCount = function(userName, serv, payUser, receUser, expiTime, guar, stat, blacklist,
callback) {
	var param = [];
	var sql = 'SELECT COUNT(1) AS totalRows FROM wm_guar ta ' +
		'LEFT JOIN wm_user tb ON ta.receUser = tb.`user` ' +
		'LEFT JOIN (SELECT 1 blacklist, -1 `user`, comp, MIN(startTime) startTime FROM wm_blacklist ' +
		'WHERE TIMESTAMPDIFF(SECOND,startTime,NOW()) > 0 AND TIMESTAMPDIFF(SECOND,expiTime,NOW()) < 0 AND listType = 1 ' +
		'AND comp > 0 GROUP BY comp UNION SELECT 1 blacklist, `user`, -1 comp, MIN(startTime) startTime FROM wm_blacklist ' +
		'WHERE TIMESTAMPDIFF(SECOND,startTime,NOW()) > 0 AND TIMESTAMPDIFF(SECOND,expiTime,NOW()) < 0 AND listType = 1 ' +
		'AND (comp = 0 OR comp IS NULL) GROUP BY `user`) td ' +
		'ON ((ta.receComp = td.comp AND ta.receComp > 0) OR ta.receUser = td.`user`) AND TIMESTAMPDIFF(SECOND,td.startTime,ta.guarTime) > 0 ' +
		'LEFT JOIN wm_user tf ON ta.payUser = tf.`user` ' +
		'LEFT JOIN wm_comp te ON tf.comp = te.comp ' +
		'LEFT JOIN wm_user tg ON te.admi = tg.`user` AND tg.comp = te.comp ' +
		'LEFT JOIN wm_user th ON ta.payccto = th.`user` ' +
		'LEFT JOIN wm_VIP tk on (ta.payUser = tk.user OR (ta.payComp > 0 AND ta.payComp = tk.comp)) AND tk.checked = 1 ' +
		'AND now() >= tk.startTime AND timestampDiff(DAY, now(), tk.endTime) >= 0 ' +
		'AND tk.memb IN (select max(memb) memb  from wm_VIP where checked = 1 GROUP BY comp ) ' +
		'AND DATEDIFF(NOW(),tk.startTime) >=0 and DATEDIFF(NOW(),tk.endTime) <=0 ' +
		'WHERE (tf.userAcco = ? OR (tf.mobi = ? AND tf.mobiBind = 1) OR tg.userAcco = ? OR (tg.mobi = ? AND tg.mobiBind = 1) OR th.userAcco = ? OR (th.mobi = ? AND th.mobiBind = 1)) ';
	param.push(userName, userName, userName, userName, userName, userName);
	if (serv && serv != '0') {
		sql += 'AND ta.serv = ? ';
		param.push(serv);
	}
	if (receUser) {
		sql += 'AND (tb.userAcco = ? OR (tb.mobi = ? AND tb.mobiBind = 1)) ';
		param.push(receUser, receUser);
	}
	if (payUser && payUser != '0') {
		sql += 'AND ta.payUser = ? ';
		param.push(payUser);
	}
	if (expiTime) {
		sql += 'AND DATEDIFF(?, ta.expiTime) <= 0 ';
		param.push(expiTime);
	}
	if (guar && guar != '0') {
		sql += 'AND ta.guar = ? ';
		param.push(guar);
	}
	if (stat && stat != '0') {
		sql += 'AND ta.stat = ? ';
		param.push(stat);
	}
	if (blacklist && blacklist != '0') {
		sql += 'AND td.blacklist = 1 ';
	}
	sql += ';';
	mysql_query(sql, param, callback);
};

//列表付款人
module.exports.getGuarPays = function(userName, serv, payUser, receUser, expiTime, guar, stat, blacklist, rowCount,
	pageIndex, callback) {
	var param = [];
	var sql =
		'SELECT ta.guar, ta.receUser, tb.`name` receUserName, tc.compAlia receCompAlia, te.compAlia payCompAlia, ' +
		'IFNULL(ta.receCel,0) receCel, IFNULL(ta.payCel,0) payCel, ta.stat, ta.certStat, ta.IsEv, td.blacklist, tk.checked receUserVip, tl.evaluation, ta.receccto, ta.payccto,  ' +
		'ta.guarserv, tgs.servName guarservName, ta.guardepaport, concat(tpa.portName,\'/\',tpa.chsName) guardepaPortName, ta.guardestport, concat(tst.portName,\'/\',tst.chsName) guardestPortName ' +
		'FROM wm_guar ta ' +
		'LEFT JOIN wm_user tb ON ta.receUser = tb.`user` ' +
		'LEFT JOIN wm_comp tc ON tb.comp = tc.comp ' +
		'LEFT JOIN wm_serv tgs ON ta.guarserv = tgs.serv ' +
		'LEFT JOIN wm_port tpa ON ta.guardepaport = tpa.port ' +
		'LEFT JOIN wm_port tst ON ta.guardestport = tst.port ' +
		'LEFT JOIN (select evaluation, ID from wm_evaluation where Etype = \'SF\') tl ON tl.ID = ta.guar ' +
		'LEFT JOIN (SELECT 1 blacklist, -1 `user`, comp, MIN(startTime) startTime FROM wm_blacklist ' +
		'WHERE TIMESTAMPDIFF(SECOND,startTime,NOW()) > 0 AND TIMESTAMPDIFF(SECOND,expiTime,NOW()) < 0 AND listType = 1 ' +
		'AND comp > 0 GROUP BY comp UNION SELECT 1 blacklist, `user`, -1 comp, MIN(startTime) startTime FROM wm_blacklist ' +
		'WHERE TIMESTAMPDIFF(SECOND,startTime,NOW()) > 0 AND TIMESTAMPDIFF(SECOND,expiTime,NOW()) < 0 AND listType = 1 ' +
		'AND (comp = 0 OR comp IS NULL) GROUP BY `user`) td ' +
		'ON ((ta.receComp = td.comp AND ta.receComp > 0) OR ta.receUser = td.`user`) AND TIMESTAMPDIFF(SECOND,td.startTime,ta.guarTime) > 0 ' +
		'LEFT JOIN wm_user tf ON ta.payUser = tf.`user` ' +
		'LEFT JOIN wm_comp te ON tf.comp = te.comp ' +
		'LEFT JOIN wm_user tg ON te.admi = tg.`user` AND tg.comp = te.comp ' +
		'LEFT JOIN wm_user th ON ta.payccto = th.`user` ' +
		'LEFT JOIN wm_VIP tk on (ta.receUser = tk.user OR (ta.receComp > 0 AND ta.receComp = tk.comp)) AND tk.checked = 1 ' +
		'AND now() >= tk.startTime AND timestampDiff(DAY, now(), tk.endTime) >= 0 ' +
		'AND tk.memb IN (select max(memb) memb  from wm_VIP where checked = 1 GROUP BY comp ) ' +
		'AND DATEDIFF(NOW(),tk.startTime) >=0 and DATEDIFF(NOW(),tk.endTime) <=0 ' +
		'WHERE (tf.userAcco = ? OR (tf.mobi = ? AND tf.mobiBind = 1) OR tg.userAcco = ? OR (tg.mobi = ? AND tg.mobiBind = 1) OR th.userAcco = ? OR (th.mobi = ? AND th.mobiBind = 1)) ';
	param.push(userName, userName, userName, userName, userName, userName);
	if (serv && serv != '0') {
		sql += 'AND ta.serv = ? ';
		param.push(serv);
	}
	if (receUser) {
		sql += 'AND (tb.userAcco = ? OR (tb.mobi = ? AND tb.mobiBind = 1)) ';
		param.push(receUser, receUser);
	}
	if (payUser && payUser != '0') {
		sql += 'AND ta.payUser = ? ';
		param.push(payUser);
	}
	if (expiTime) {
		sql += 'AND DATEDIFF(? ,ta.expiTime) <= 0 ';
		param.push(expiTime);
	}
	if (guar && guar != '0') {
		sql += 'AND ta.guar = ? ';
		param.push(guar);
	}
	if (stat && stat != '0') {
		sql += 'AND ta.stat = ? ';
		param.push(stat);
	}
	if (blacklist && blacklist != '0') {
		sql += 'AND td.blacklist = 1 ';
	}
	sql += 'ORDER BY ta.guar DESC ';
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

//详情
module.exports.getGuar = function(guar, callback) { 
	console.log('guar=' + guar);
	mysql_query(
		'SELECT ta.guar, ta.serv, tb.servName, ta.trans, ta.voyage, ta.billNum, ta.cartNum, ta.CNYguarCre, ta.CNYdepoF, ta.USDdepoF, ta.CNYdepoS, ta.USDdepoS, ' +
		'ta.FexpiTime, ta.SexpiTime, ta.guarTarget, ta.stat, ta.payUser, tc.userAcco payAcco, tc.wxtoken paywxtoken, IFNULL(tc.wshowname,\'\') paywshowname, tc.`name` payName,tc.comp payComp, tc.mobi paymobi, td.compAlia payCompAlia, td.compName paycompName,' +
		'td.invoicecompName payinvoicecompName, td.invoiceEcompName payinvoiceEcompName, td.invoiceAdd payinvoiceAdd, td.invoiceEAdd payinvoiceEAdd, ' +
		'IFNULL(td.RMBbank,\'\') payRMBbank, IFNULL(td.RMBbankNo,\'\') payRMBbankNo, IFNULL(td.USDbank,\'\') payUSDbank, IFNULL(td.USDbankNo,\'\') payUSDbankNo, IFNULL(td.TaxNo,\'\') payTaxNo, td.mailadd paymailadd, td.IsGtaxpayer payIsGtaxpayer, td.licestr paylicestr, ' +
		'IFNULL(ta.payCel,0) payCel, ta.receUser, tg.userAcco receAcco, tg.wxtoken recewxtoken, IFNULL(tg.wshowname,\'\') recewshowname, tg.`name` receName, tg.mobi recemobi, tg.comp receComp, ' +
		'th.compAlia receCompAlia, th.compName rececompName, th.invoicecompName receinvoicecompName, th.invoiceEcompName receinvoiceEcompName, th.invoiceAdd receinvoiceAdd, th.invoiceEAdd receinvoiceEAdd, ' +
		'IFNULL(th.RMBbank,\'\') receRMBbank, IFNULL(th.RMBbankNo,\'\') receRMBbankNo, IFNULL(th.USDbank,\'\') receUSDbank, IFNULL(th.USDbankNo,\'\') receUSDbankNo, IFNULL(th.TaxNo,\'\') receTaxNo, th.mailadd recemailadd, th.IsGtaxpayer receIsGtaxpayer, th.licestr recelicestr, ' +
		'IFNULL(ta.receCel,0) receCel, ta.perfCert, ta.predetail, ' +
		'ta.perfCertTime, ta.perfCertLabe, ta.certStat, IFNULL(ta.certStatLabe,\'\') certStatLabe, ta.invoCopy, ta.invoCopyLabe, ta.payVouch, ta.payVouchLabe, ' +
		'IF(ta.perfCert > 0 AND ta.certStat < 1,10 - DATEDIFF(NOW(),ta.perfCertTime),NULL) remainTime, ta.guarTime, ta.busTime, ' +
		'ta.payRevTime, ta.payCelTime, ta.receCelTime, IFNULL(ta.commentS,\'\') commentS, IFNULL(ta.commentF,\'\') commentF, ta.IsEv, IFNULL(tl.evaluation,0) evaluation, IFNULL(tl.Edit,0) Edit, ta.receccto, tm.`name` rececctoUserName, tm.wxtoken rececctowxtoken, IFNULL(tm.wshowname,\'\') rececctowshowname, ta.payccto, tn.`name` paycctoUserName, tn.wxtoken rececctowxtoken, ' +
		'ta.guarserv, tgs.servName guarservName, ta.guardepaport, tpa.portName guardepaPortName, ta.guardestport,tst.portName guardestPortName, tp.mobi platmobi, tp.email platemail, IFNULL(tl.ServicesResult,0) ServicesResult, IFNULL(tl.PriceResult,0) PriceResult, tl.Remark EvRemark, ' +
		'ta.IsDeal, ta.FOption, ta.SOption, ta.insurance, ta.insucurr, ta.beshow,  tk.amou-IFNULL(tr.residual,0) CNYresidual, ti.amou-IFNULL(ts.residual,0) USDresidual, tpr.NO predetailNo, ' +
		'CONCAT(tgs.servName, IF(IFNull(tpa.portName, \'\')=\'\',\'\',\'——\'), IFNull(tpa.portName, \'\'),IF(IFNull(tst.portName, \'\')=\'\',\'\',\'——\'), IFNull(tst.portName, \'\'),IF(IFNull(tgsp.name, \'\')=\'\',\'\',\'——\'),IFNull(tgsp.name,\'\'),IF(IFNull(tpo.portName, \'\')=\'\',\'\',\'——\'),IFNull(tpo.portName, \'\') ) content, ' +
		'IFNULL(td.WmbbplatUser,0) WmbbplatUser, IFNULL(tps.name,\'\') swmbbname, IFNULL(tps.email,\'\') swmbbemail, IFNULL(tps.mobi,\'\') swmbbmobi, IFNULL(tps.QRCodestr,\'\') swmbbQRCodestr, '+
		'IFNULL(th.WmbbplatUser,0) WmbbplatUser, IFNULL(tpf.name,\'\') fwmbbname, IFNULL(tpf.email,\'\') fwmbbemail, IFNULL(tpf.mobi,\'\') fwmbbmobi, IFNULL(tpf.QRCodestr,\'\') fwmbbQRCodestr '+
		'FROM wm_guar ta LEFT JOIN wm_serv tb ON ta.serv = tb.serv ' +
		'LEFT JOIN wm_user tc ON ta.payUser = tc.`user` '+
		'LEFT JOIN wm_comp td ON tc.comp = td.comp ' +
		'LEFT JOIN wm_user tg ON ta.receUser = tg.`user` ' +
		'LEFT JOIN wm_comp th ON tg.comp = th.comp ' +
		'LEFT JOIN wm_serv tgs ON ta.guarserv = tgs.serv ' +
		'LEFT JOIN wm_servOpti tgsp ON ta.guarservOpti = tgsp.servOpti ' +
		'LEFT JOIN wm_port tpa ON ta.guardepaport = tpa.port ' +
		'LEFT JOIN wm_port tst ON ta.guardestport = tst.port ' +
		'LEFT JOIN wm_port tpo ON ta.guarport = tpo.port ' +
		'LEFT JOIN wm_guarCre tk ON ta.CNYguarCre = tk.guarCre ' +
		'LEFT JOIN wm_guarCre ti ON ta.USDguarCre = ti.guarCre ' +
		'LEFT JOIN (select evaluation, ID, Edit, ServicesResult, PriceResult, Remark from wm_evaluation where Etype = \'SF\') tl ON tl.ID = ta.guar ' +
		'LEFT JOIN wm_user tm ON ta.receccto = tm.`user` ' +
		'LEFT JOIN wm_user tn ON ta.payccto = tn.`user` ' +
		'LEFT JOIN wm_platUser tp ON ta.platUser = tp.platUser ' +
		'LEFT JOIN wm_platUser tps ON td.WmbbplatUser = tps.platUser '+
		'LEFT JOIN wm_platUser tpf ON th.WmbbplatUser = tpf.platUser '+
		'LEFT JOIN wm_predetail tpr ON ta.predetail = tpr.predetail '+
		'LEFT JOIN (select CNYguarCre, IFNULL(SUM(CNYdepoF),0) residual from wm_guar where stat IN (10, 20, 40) group by CNYguarCre ) tr ON ta.CNYguarCre = tr.CNYguarCre ' +
		'LEFT JOIN (select USDguarCre, IFNULL(SUM(USDdepoF),0) residual from wm_guar where stat IN (10, 20, 40) group by USDguarCre ) ts ON ta.USDguarCre = ts.USDguarCre ' +
		'WHERE ta.guar = ?;',
		[guar], callback);
};

//押款id
module.exports.getGuarCre = function(guar, callback) {
	mysql_query('SELECT guarCre FROM wm_guar WHERE guar = ?;',
		[guar], callback);
};

//获取最近付款人10条
module.exports.getLateGuarUsers = function(receUser, callback) {
	console.log('receUser=' + receUser);
	mysql_query('SELECT tb.`user`, tb.`name`, tb.userAcco, tb.compAlia, 0 comp, tk.VIPType FROM wm_guar ta ' +
		'INNER JOIN v_user tb ON ta.payUser = tb.`user` ' +
		'LEFT JOIN wm_VIP tk on (tb.user = tk.user OR (tb.comp > 0 AND tb.comp = tk.comp)) AND tk.checked = 1 ' +
		'AND tk.memb IN (select max(memb) memb  from wm_VIP where checked = 1 GROUP BY comp ) ' +
		'AND DATEDIFF(NOW(),tk.startTime) >=0 and DATEDIFF(NOW(),tk.endTime) <=0 ' +
		'AND DATEDIFF(NOW(),tk.endTime) <= 0 ' +
		'WHERE ta.receUser = ? GROUP BY ta.payUser ORDER BY ta.guar DESC LIMIT 10 ;',
		[receUser], callback);
};


//获取最近收款抄送10条
module.exports.getLaterececctoUsers = function(receccto, callback) {
	mysql_query('SELECT tb.`user`, tb.`name`, tb.userAcco, tb.compAlia, 0 comp, tk.VIPType FROM wm_guar ta ' +
		'INNER JOIN v_user tb ON ta.receccto = tb.`user` ' +
		'LEFT JOIN wm_VIP tk on (tb.user = tk.user OR (tb.comp > 0 AND tb.comp = tk.comp)) AND tk.checked = 1 ' +
		'AND tk.memb IN (select max(memb) memb  from wm_VIP where checked = 1 GROUP BY comp ) ' +
		'AND DATEDIFF(NOW(),tk.startTime) >=0 and DATEDIFF(NOW(),tk.endTime) <=0 ' +
		'AND DATEDIFF(NOW(),tk.endTime) <= 0 ' +
		'WHERE ta.receUser = ? GROUP BY ta.receccto ORDER BY ta.guar DESC LIMIT 10 ;',
		[receccto], callback);
};

//获取最近付款抄送10条
module.exports.getLatepaycctoUsers = function(payccto, callback) {
	mysql_query('SELECT tb.`user`, tb.`name`, tb.userAcco, tb.compAlia, 0 comp, tk.VIPType FROM wm_guar ta ' +
		'INNER JOIN v_user tb ON ta.payccto = tb.`user` ' +
		'LEFT JOIN wm_VIP tk on (tb.user = tk.user OR (tb.comp > 0 AND tb.comp = tk.comp)) AND tk.checked = 1 ' +
		'AND tk.memb IN (select max(memb) memb  from wm_VIP where checked = 1 GROUP BY comp ) ' +
		'AND DATEDIFF(NOW(),tk.startTime) >=0 and DATEDIFF(NOW(),tk.endTime) <=0 ' +
		'AND DATEDIFF(NOW(),tk.endTime) <= 0 ' +
		'WHERE ta.payUser = ? GROUP BY ta.payccto ORDER BY ta.guar DESC LIMIT 10 ;',
		[payccto], callback);
};

/*//验证是否付款黑名单
module.exports.checkBlack = function(user, callback){
  mysql_query('SELECT COUNT(1) totalRows FROM wm_blacklist ta ' +
    'INNER JOIN wm_user tb ON (ta.`user` = tb.`user` OR (tb.comp > 0 AND ta.comp = tb.comp)) AND tb.`user` = ? ' +
    'WHERE TIMESTAMPDIFF(SECOND,ta.startTime,NOW()) > 0 AND TIMESTAMPDIFF(SECOND,ta.expiTime,NOW()) < 0 AND ta.listType = 2;',
    [user],callback)
};*/

//信用余额是否启用
module.exports.chkDepo = function(user, callback) {
	mysql_query('SELECT IFNULL(tb.depositEnab, ta.depositEnab) enab FROM wm_user ta ' +
		'LEFT JOIN wm_comp tb ON ta.comp = tb.comp WHERE ta.`user` = ?;',
		[user], callback)
};

//信用余额是否可用

module.exports.chkResiEnab = function(user, callback) {
	mysql_query('SELECT COUNT(1) totalRows FROM wm_guar ta ' +
		'INNER JOIN wm_user tb ON tb.user = ta.payUser ' +
		'WHERE (ta.payUser = ? OR (tb.comp = (SELECT comp FROM wm_user WHERE `user` = ?))) ' +
		'AND NOW() > ta.expiTime AND ta.stat IN (10, 20, 40);',
		[user, user], callback)
};

/*
module.exports.chkResiEnab = function(user, callback){
	console.log('user='+user);
  mysql_query('SELECT COUNT(1) totalRows FROM wm_guar WHERE ' +
    '(payUser = ? OR (payComp = (SELECT comp FROM wm_user WHERE `user` = ?) AND payComp > 0)) ' +
    'AND NOW() > expiTime AND stat IN (10, 20, 40);',
    [user,user],callback)
};*/

//信用余额列表
module.exports.getResis = function(user, userName, callback) {
	mysql_query(
		'SELECT ta.guarCre, if(ta.curr = 2,\'$\',\'￥\') curr, ta.amou - IFNULL(SUM(tb.depoF),0) residual, ' +
		'IF(ta.ownUser > 0,\'专用\',\'公共\') type ' +
		'FROM wm_guarCre ta LEFT JOIN wm_guar tb ON ta.guarCre = tb.guarCre AND tb.stat IN (10, 20, 40) ' +
		'LEFT JOIN wm_user tc ON ta.cont = tc.`user` ' +
		'WHERE (((ta.`user` = ? OR (ta.comp = (SELECT comp FROM wm_user WHERE `user` = ?) AND ta.comp > 0)) ' +
		'AND (ta.ownUser = 0 OR ta.ownUser IS NULL)) ' +
		'OR (ta.ownUser = ? AND (tc.userAcco = ? OR (tc.mobi = ? AND tc.mobiBind = 1)))) ' +
		'AND DATEDIFF(NOW(),ta.endTime) <= 0 GROUP BY ta.guarCre ;',
		[user, user, user, userName, userName], callback)
};

//信用余额最终
module.exports.getResidual = function(user, userName, callback) {
	var black = 0;
	module.exports.chkDepo(user, function(err, resultdep) {
		if (!err) {
			if (resultdep.length > 0) {
				module.exports.chkResiEnab(user, function(err, resEnab) {
					if (!err) {
						var tmpResi = {};
						if (resultdep[0].enab == 1) {
							tmpResi.enab = 1;
						} else {
							tmpResi.enab = 0;
						}
						if (resEnab[0].totalRows <= 0) {
							tmpResi.resiEnab = 1;
						} else {
							tmpResi.resiEnab = 0;
						}
						if (tmpResi.enab == 1 && tmpResi.resiEnab == 1) {
							module.exports.getResis(user, userName, function(err, result) {
								tmpResi.residual = result;
								callback(false, [tmpResi]);
							})
						} else {
							tmpResi.residual = [];
							callback(false, [tmpResi]);
						}
					} else {
						callback(true, 1);
					}
				});
			} else {
				callback(true, 1);
			}
		} else {
			callback(true, 1);
		}
	});
};

//信用余额详情
module.exports.getResi = function(guarCre, callback) {
	mysql_query('SELECT IF(DATEDIFF(NOW(),ta.endTime) <= 0, ta.amou - IFNULL(SUM(tb.depoF),0), 0) residual ' +
		'FROM wm_guarCre ta LEFT JOIN wm_guar tb ON ta.guarCre = tb.guarCre AND tb.stat IN (10, 20, 40) ' +
		'WHERE ta.guarCre = ? GROUP BY ta.guarCre ;',
		[guarCre], callback)
};

//付款权限 
module.exports.getUserPriv = function(user, callback) {
	mysql_query('select ifNull(td.admi, 0) admi, ta.adva, ta.cont, ta.prov, ta.paym, ta.cash, ta.comp, ' +
		'td.guarPriv, te.platUser ' +
		'from wm_user ta ' +
		'left join wm_comp td on ta.comp = td.comp and ta.user = td.admi ' +
		'left join wm_comp te on ta.comp = te.comp ' +
		'where ta.user = ?;', [user], callback);
};

//新增保函
module.exports.newGuar = function(userName, receccto, payUser, payComp, serv, trans, voyage, billNum, cartNum, guarCre,
	depo, expiTime, busTime, guarTarget, comment, Option, platUser, callback) {
	mysql_query(
		'INSERT INTO wm_guar (receUser, receComp, receccto, payUser, payComp, serv, trans, voyage, billNum, cartNum, guarCre, depo, expiTime, busTime, ' +
		'guarTime, guarTarget, stat, perfCert, certStat, invoCopy, payVouch, comment, `Option`,IsEv,platUser) ' +
		'SELECT ta.`user`, ta.comp, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?, ?, ?, ?, ?, ?, ?, ?, ?, ? FROM wm_user ta ' +
		'WHERE (ta.userAcco = ? OR (ta.mobi = ? AND ta.mobiBind = 1));',
		[receccto, payUser, payComp, serv, trans, voyage, billNum, cartNum, guarCre, depo, expiTime, busTime,
			guarTarget, 50, 0, 0, 0, 0, comment, Option, -1, platUser, userName, userName, payUser
		], callback)
};

//上传履约证明
module.exports.perfCertLabe = function(userName, guar, perfCertLabe, callback) {
	mysql_query('UPDATE wm_guar SET perfCertLabe = ? WHERE guar = ? AND perfCert < 1 ' +
		'AND (receUser = (SELECT `user` FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) LIMIT 1) ' +
		'OR (receComp > 0 OR receComp = (SELECT comp FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) AND comp > 0 LIMIT 1)));',
		[perfCertLabe, guar, userName, userName, userName, userName], callback)
};

//确认履约证明
module.exports.perfCertCon = function(userName, guar, callback) {
	mysql_query('UPDATE wm_guar SET perfCert = 1, perfCertTime = NOW() WHERE guar = ? ' +
		'AND (receUser = (SELECT `user` FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) LIMIT 1) ' +
		'OR (receComp > 0 OR receComp = (SELECT comp FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) AND comp > 0 LIMIT 1)));',
		[guar, userName, userName, userName, userName], callback)
};

//上传发票复印件
module.exports.invoCopyLabe = function(userName, guar, invoCopyLabe, callback) {
	mysql_query('UPDATE wm_guar SET invoCopyLabe = ? WHERE guar = ? ' +
		'AND (receUser = (SELECT `user` FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) LIMIT 1) ' +
		'OR (receComp > 0 OR receComp = (SELECT comp FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) AND comp > 0 LIMIT 1)));',
		[invoCopyLabe, guar, userName, userName, userName, userName], callback)
};

//确认发票复印件
module.exports.invoCopyCon = function(userName, guar, callback) {
	mysql_query('UPDATE wm_guar SET invoCopy = 1 WHERE guar = ? ' +
		'AND (receUser = (SELECT `user` FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) LIMIT 1) ' +
		'OR (receComp > 0 OR receComp = (SELECT comp FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) AND comp > 0 LIMIT 1)));',
		[guar, userName, userName, userName, userName], callback)
};

//履约状态异议内容
module.exports.certStatLabe = function(userName, guar, certStatLabe, callback) {
	mysql_query('UPDATE wm_guar SET certStat = 2, certStatLabe = ? WHERE guar = ? ' +
		'AND (payUser = (SELECT `user` FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) LIMIT 1) ' +
		'OR (payComp > 0 OR payComp = (SELECT comp FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) AND comp > 0 LIMIT 1)));',
		[certStatLabe, guar, userName, userName, userName, userName], callback)
};

//修改履约状态
module.exports.certStatCon = function(userName, guar, certStat, callback) {
	mysql_query('UPDATE wm_guar SET certStat = ? WHERE guar = ? ' +
		'AND (payUser = (SELECT `user` FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) LIMIT 1) ' +
		'OR (payComp > 0 OR payComp = (SELECT comp FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) AND comp > 0 LIMIT 1)));',
		[certStat, guar, userName, userName, userName, userName], callback)
};

//上传付款水单
module.exports.payVouchLabe = function(userName, guar, payVouchLabe, callback) {
	mysql_query('UPDATE wm_guar SET payVouchLabe = ? WHERE guar = ? ' +
		'AND (payUser = (SELECT `user` FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) LIMIT 1) ' +
		'OR (payComp > 0 OR payComp = (SELECT comp FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) AND comp > 0 LIMIT 1)));',
		[payVouchLabe, guar, userName, userName, userName, userName], callback)
};

//确认付款水单
module.exports.payVouchCon = function(userName, guar, callback) {
	mysql_query('UPDATE wm_guar SET payVouch = 1 WHERE guar = ? ' +
		'AND (payUser = (SELECT `user` FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) LIMIT 1) ' +
		'OR (payComp > 0 OR payComp = (SELECT comp FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) AND comp > 0 LIMIT 1)));',
		[guar, userName, userName, userName, userName], callback)
};

//判断操作是为哪一方以及状态
module.exports.checkUser = function(userName, guar, callback) {
	mysql_query('SELECT ta.receUser, tb.comp receComp, tc.compAlia rececompAlia, tc.compName rececompName, ' +
		'ta.payUser, td.comp payComp, te.compAlia paycompAlia, te.compName paycompName, ' +
		'ta.receCel, ta.payCel, ta.depo, ta.billNum, ta.busTime, tk.curr, ' +
		'IF(DATEDIFF(ta.expiTime, now()) < 0 OR ta.expiTime IS NULL, 1, 0) expied, ta.stat ' +
		'FROM wm_guar ta ' +
		'LEFT JOIN wm_user tb ON ta.receUser = tb.user ' +
		'LEFT JOIN wm_comp tc ON tc.comp = tb.comp ' +
		'LEFT JOIN wm_user td ON ta.payUser = td.user ' +
		'LEFT JOIN wm_comp te ON te.comp = td.comp ' +
		'LEFT JOIN wm_guarCre tk ON ta.guarCre = tk.guarCre ' +
		'WHERE ta.guar = ? AND (tb.userAcco = ? OR (tb.mobi = ? AND tb.mobiBind = 1));',
		[guar, userName, userName], callback)
};

//修改状态
module.exports.chgStat = function(guar, stat, callback) {
	console.log('stat=' + stat);
	if (stat == 40) {
		mysql_query('UPDATE wm_guar SET stat = ? WHERE guar = ?  AND stat <> 30;', [stat, guar],
			callback) //AND certStat = 1 除去已履约
	} else if (stat == 10 || stat == 20) {
		mysql_query('UPDATE wm_guar SET stat = ?, payRevTime = NOW() WHERE guar = ? AND stat <> 30;', [stat, guar],
			callback)
	} else if (stat == 60) { //拒绝
		mysql_query('UPDATE wm_guar SET stat = ?, payCelTime = NOW() WHERE guar = ? AND stat = 50;', [stat, guar],
			callback)
	} else if (stat == 80) { //撤销
		mysql_query('UPDATE wm_guar SET stat = ?, receCelTime = NOW() WHERE guar = ? AND stat = 50;', [stat, guar],
			callback)
	} else {
		mysql_query('UPDATE wm_guar SET stat = ? WHERE guar = ? AND stat <> 30;', [stat, guar], callback)
	}
};

//收款方取消
module.exports.receCel = function(guar, callback) { //取消这个步骤
	mysql_query('UPDATE wm_guar SET receCel = 1, receCelTime = NOW() WHERE guar = ? ;', [guar], callback)
};

//付款方取消
module.exports.payCel = function(guar, callback) { //取消这个步骤
	mysql_query('UPDATE wm_guar SET payCel = 1, payCelTime = NOW() WHERE guar = ? ;', [guar], callback)
};

//核销
module.exports.recePaid = function(guar, callback) {
	mysql_query('UPDATE wm_guar SET stat = 30, recePaid = 1, recePaidTime = NOW() WHERE guar = ? AND stat <> 30;', [
		guar
	], callback)
};

//加入黑名单
module.exports.addToBlack = function(guar, user, comp, callback) {
	mysql_query('insert into wm_blacklist (guar, `user`, comp, listType, startTime, expiTime) ' +
		'values ( ?, ?, ?, 2, NOW(), ?);', [guar, user, comp, '2100-01-01 00:00:00'], callback)
};

//从黑名单中移除
module.exports.rmFromBlack = function(guar, callback) {
	mysql_query('UPDATE wm_blacklist SET expiTime = NOW() WHERE guar = ? AND listType = 2;', [guar], callback)
};

//过期处理
module.exports.expireTime = function(guar, callback) {
	var param = [];
	var sql = 'UPDATE wm_guar SET stat = 20 WHERE timestampDiff(SECOND, expiTime, now()) >= 0 AND stat = 10 ';
	if (guar && guar != 0) {
		sql += 'AND guar = ? ';
		param.push(guar);
	}
	sql += ';';
	mysql_query(sql, param, callback);
};

//保函超期自动确认
module.exports.confimTime = function(guar, callback) {
	mysql_query('UPDATE wm_guar SET certStat = 1 WHERE timestampDiff(SECOND, perfCertTime, now()) >= 864000 ' +
		'AND certStat <> 2 AND guar = ?;', [guar], callback);
};

//发送邮件时数据获取
module.exports.getGuarMail = function(guar, callback){
	mysql_query('SELECT ta.guar, ta.receUser,tb.`name` receName, tb.wxtoken recewxtoken, ta.payUser, tb.userAcco receAcco, '+
	'tc.compAlia receCompAlia, tc.compName rececompName, ta.guarserv, ' +
	'td.`name` payName, td.wxtoken paywxtoken, td.userAcco payAcco, te.compAlia payCompAlia, te.compName paycompName, ' +
	'ta.guarserv, tgs.servName guarservName, ta.guarservOpti, tgsp.name guarservOptiName, ta.guardepaport, tpa.portName guardepaPortName, '+
	'ta.guardestport, tst.portName guardestPortName, ta.guarport, tpo.portName guarPortName, tf.wxtoken rececctowxtoken, ' +
	'ta.CNYdepoF, ta.USDdepoF, ta.CNYdepoS, ta.USDdepoS, ta.stat, ta.guarTime, '+
	'billNum, FexpiTime, SexpiTime, busTime, certStat, certStatLabe,recePaidTime, tp.name platname, tp.mobi platmobi, tp.email platemail, '+
	'CONCAT(tgs.servName, IF(IFNull(tpa.portName, \'\')=\'\',\'\',\'——\'), IFNull(tpa.portName, \'\'),IF(IFNull(tst.portName, \'\')=\'\',\'\',\'——\'), IFNull(tst.portName, \'\'),IF(IFNull(tgsp.name, \'\')=\'\',\'\',\'——\'),IFNull(tgsp.name,\'\'),IF(IFNull(tpo.portName, \'\')=\'\',\'\',\'——\'),IFNull(tpo.portName, \'\') ) content '+
	'FROM wm_guar ta ' +
	'LEFT JOIN wm_user tb ON ta.receUser = tb.`user` LEFT JOIN wm_comp tc ON tb.comp = tc.comp ' +
	'LEFT JOIN wm_user td ON ta.payUser = td.`user` LEFT JOIN wm_comp te ON td.comp = te.comp ' +
	'LEFT JOIN wm_user tf ON ta.receccto = tf.`user` LEFT JOIN wm_comp tg ON tf.comp = tg.comp ' +
	'LEFT JOIN wm_platUser tp ON ta.platUser = tp.platUser '+
	'LEFT JOIN wm_serv tgs ON ta.guarserv = tgs.serv '+
	'LEFT JOIN wm_servOpti tgsp ON ta.guarservOpti = tgsp.servOpti '+
	'LEFT JOIN wm_port tpa ON ta.guardepaport = tpa.port '+
	'LEFT JOIN wm_port tst ON ta.guardestport = tst.port '+
	'LEFT JOIN wm_port tpo ON ta.guarport = tpo.port '+
	'WHERE ta.guar = ? ;', [guar], callback);
};

//未确认时删除
module.exports.delGuar = function(guar, callback) {
	mysql_query('UPDATE wm_guar SET stat = 60 WHERE stat = 50 AND guar = ?;', [guar], callback);
};

//获取当前时间
module.exports.getNow = function(callback) {
	mysql_query('SELECT NOW() NOWDate;',
		[], callback);
};

//修改收款抄送人
module.exports.receccto = function(guar, receccto, callback) {
	mysql_query('UPDATE wm_guar SET receccto = ? WHERE guar = ? ;', [receccto, guar], callback)
};

//修改付款抄送人
module.exports.payccto = function(guar, payccto, callback) {
	mysql_query('UPDATE wm_guar SET payccto = ? WHERE guar = ? ;', [payccto, guar], callback)
};


//添加附件(废弃)
module.exports.newGuarFile = function(guar, FileName, Path, callback) {
	mysql_query('insert into wm_guarFile (guar, FileName, Path, Enable) ' +
		'values (?, ?, ?, 1);', [guar, FileName, Path], callback)
};

//获取附件(废弃)
module.exports.getGuarFile = function(guar, callback) {
	mysql_query('select guarFile, guar, FileName, Path from wm_guarFile where guar = ? AND Enable = 1;', [guar],
		callback)
};

//删除附件(废弃)
module.exports.deleteGuarFile = function(guarFile, callback) {
	mysql_query('update wm_guarFile set Enable = 0 where guarFile = ?;', [guarFile], callback)
};

//添加附件
module.exports.NewFile = function(FileName, guar, Filestr, callback) {
	var sql = '';
	var param = [];
	sql = 'INSERT INTO wm_guarFiles (FileName, guar, Filestr) VALUES (?,?,?);';
	param.push(FileName, guar, Filestr);
	mysql_query(sql, param, callback);
};

//取附件列表
module.exports.getFiles = function(guar, callback) {
	mysql_query('select  ta.guarFile, ta.guar, FileName from wm_guarFiles ta where ta.guar = ?;', [guar], callback);
};

//取附件
module.exports.getFile = function(guarFile, callback) {
	mysql_query('select ta.Filestr from wm_guarFiles ta where ta.guarFile = ?;', [guarFile], callback);
};

//获取询盘id
module.exports.getEnquRepl = function(enqu, userName, callback) {
	console.log('enqu=' + enqu);
	console.log('userName=' + userName);
	mysql_query(
		'select ta.enqu, ta.enquer, ta.repl, tb.repler, ta.isGuar, tc.cabDisp, td.compName reqcompName , td.compAlia reqcompAlia , te.compName rescompName, te.compAlia rescompAlia, tc.currCos, ' +
		'tf.servName, tg.portName depaPortName, th.portName destPortName, IFNULL(ta.enquMemo,\'\') enquMemo, ti.carrName, tb.expiDate YJexpiDate, ifNull(tb.sailTime,\'\') sailTime, ifNull(tb.closTime,\'\') closTime, ' +
		'tb.sailDays, tb.trans, tb.voyage, tb.tranPort, tb.replTime, tb.replMemo, case when tb.tranPort = 0 then \'直达\' else tj.portName end AS tranPortName , ' +
		'IFNULL(tb.GP20,0)+IFNULL(tb.GP40,0)+IFNULL(tb.NOR40,0)+IFNULL(tb.HQ40,0)+IFNULL(tb.HQ45,0)+IFNULL(tb.RF20,0)+IFNULL(tb.RF40,0)+IFNULL(tb.FR20,0)+IFNULL(tb.FR40,0)+IFNULL(tb.RTMi,0)+IFNULL(tb.KGAi,0) allDepoCos, ' +
		'IF(ta.repl = tb.repl, 1, 0) AS ZB, tc.allDepo cabDepo, tb.cabsailTime, tb.cabclosTime, tb.lastShutTime, tb.delayhours, tc.curr cabcurr ' +
		'from wm_enqu ta ' +
		'left join wm_repl tb on ta.enqu = tb.enqu ' +
		'left join wm_cabDisp tc on ta.enqu = tc.enqu ' +
		'left join v_user td on ta.enquer = td.user ' +
		'left join v_user te on te.user = tb.repler ' +
		'left join wm_serv tf on ta.serv = tf.serv ' +
		'left join wm_port tg on ta.depaPort = tg.port ' +
		'left join wm_port th on ta.destPort = th.port ' +
		'left join wm_carr ti on tb.carr = ti.carr ' +
		'left join wm_port tj on tb.tranPort = tj.port ' +
		'left join wm_user tw on ta.enquer = tw.user ' +
		'where ta.enqu = ? and tw.userAcco = ? and IFNULL(tb.repler,0) > 0 ;', [enqu, userName], callback);
};


