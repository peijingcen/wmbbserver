'use strict';

var mysql_query = require('../mysql/mysql_query');

//验证Recommend存在
module.exports.existsRecommend  = function(user, Type, RecommendID, callback) {
	console.log('user='+user);
	console.log('Type='+Type);
	console.log('RecommendID='+RecommendID);
	mysql_query('select 1 from wm_recommend WHERE user = ? AND Type = ? '+
	'AND idbyuser = ? AND DATEDIFF(`redate`,NOW())=0;', 
	[user,Type,RecommendID], callback);
};

//Recommend
module.exports.getRecommend = function(user, Type, idbyuser, callback) {
	console.log('user='+user);
	console.log('Type='+Type);
	console.log('idbyuser='+idbyuser);
	var param = []; 
	var sql = 'SELECT InsertRecommend(?,?,?) Recommend;';
	param.push(user, Type, idbyuser,user);
	mysql_query(sql, param, callback);
};

//列表行数
module.exports.getRecommendCount = function(recommend, user, callback) {
	var param = []; 
	var sql = 'SELECT COUNT(tb.recommenditem) AS totalRows,tc.countbyday,tc.maxbyday FROM wm_recommend AS ta ' +
		'LEFT JOIN wm_recommenditem tb ON tb.recommend = ta.recommend ' +
		'LEFT JOIN (select Type, COUNT(1) countbyday, MAX(idbyuser) maxbyday from wm_recommend where user=? AND DATEDIFF(`redate`,NOW())=0 GROUP BY Type) tc ON ta.Type=tc.Type '+
		'WHERE ta.recommend=?;';
		param.push(user,recommend);
	mysql_query(sql, param, callback);
};

//验证是否有权限
module.exports.viewCont = function(lgUser, lgComp, callback) {
	mysql_query(
		'SELECT IF(DATEDIFF(NOW(),IFNULL(tb.contTo, ta.contTo)) <= 0, 1, 0) viewCont, IFNULL(VIPType,5) VIPType ' +
		'FROM wm_user ta ' +
		'LEFT JOIN wm_comp tb ON ta.comp = tb.comp ' +
		'LEFT JOIN wm_VIP tk on (ta.user = tk.user OR (ta.comp > 0 AND ta.comp = tk.comp)) AND tk.checked = 1 ' +
		'AND tk.memb IN (select max(memb) memb  from wm_VIP where DATEDIFF(NOW(),startTime) >=0 and DATEDIFF(NOW(),endTime) <=0 GROUP BY comp ) ' +
		'AND DATEDIFF(NOW(),tk.endTime) <= 0 ' +
		'WHERE (ta.`user` = ? OR (ta.comp = ? AND ta.comp > 0)) LIMIT 1;',
		[lgUser, lgComp], callback);
};

//运价列表行数
module.exports.getDispAdvaCount = function(isView, isPlat, serv, depaPort, destPort, advaType, booking, freight,
	qing,shipSpace, callback) {
	var param = []; //极限20条展示
	var sql = 'SELECT IF(COUNT(ta.advantage)>IF(ts.servType=1,IFNULL(SUBSTRING(tbb.Content, 3, 2), 20),IFNULL(SUBSTRING(tbb.Content, 5, 2), 20)),IF(ts.servType=1,IFNULL(SUBSTRING(tbb.Content, 3, 2), 20),IFNULL(SUBSTRING(tbb.Content, 5, 2), 20)),COUNT(ta.advantage)) +0 AS totalRows  FROM wm_advantage AS ta ' +
		'INNER JOIN v_user AS td ON ta.`user` = td.`user`  AND IFNULL(td.leav,0) <>1 ' +
		'LEFT JOIN wm_serv ts ON ts.serv=? '+
		'LEFT JOIN wm_SysRemark tl ON tl.code = \'B\' ' +
		'LEFT JOIN wm_SysRemark tbb ON tbb.code = \'BB\' ' +
		'WHERE ta.enab = 1 AND ta.user > 0  AND ta.flag=1 '+
		'AND td.VIPType <= substring(tl.Content,1,1) ';
	param.push(serv);
	if (advaType == 1) {
		sql += ' AND ta.advaType = 1 ';
	} else {
		sql += ' AND ta.advaType = 0 ';
	}
	if (!isView && isView == '0') {
		sql += 'AND DATEDIFF(NOW(),ta.platTime)<= 0 ';
	}
	if (isPlat) {
		sql += 'AND IF(DATEDIFF(NOW(),ta.platTime)<= 0,1,0) = ? ';
		param.push(isPlat);
	}
	if (serv && serv != '0') {
		sql += 'AND ta.serv = ? ';
		param.push(serv);
	}
	if (depaPort && depaPort != '0') {
		sql +=
			'AND (ta.depaPort = ? OR ta.depaLine = (select line from wm_port where `port` = ?) OR (ta.depaPort = 0 AND ta.depaLine = 0) )';
		param.push(depaPort, depaPort);
	}
	if (destPort && destPort != '0') {
		sql +=
			'AND (ta.destPort = ? OR ta.destLine = (select line from wm_port where `port` = ?)  OR (ta.destPort = 0 AND ta.destLine = 0) )';
		param.push(destPort, destPort);
	}
	// if (carr && carr != '0'){
	// 	sql += 'AND ta.carr = ? ';
	// 	param.push(carr);
	// }
	if (booking == '1' || booking == true || booking == 'true') {
		sql += ' AND ta.booking = 1 ';
	}
	if (freight == '1' || freight == true || freight == 'true') {
		sql += ' AND ta.freight = 1 ';
	}
	if (qing == '1' || qing == true || qing == 'true') {
		sql += ' AND ta.qing = 1 ';
	}
	if (shipSpace == '1' || shipSpace == true || shipSpace == 'true') {
		sql += ' AND ta.shipSpace = 1 ';
	}
	sql += ';';
	mysql_query(sql, param, callback);
};

//运价列表
module.exports.getDispAdvas = function(rowCount, pageIndex, recommend, user, isView, isPlat, serv, depaPort, destPort,
	advaType, booking, freight, qing, shipSpace, callback) {
	var param = []; 
	var sql =
		'SELECT DISTINCT ta.advantage, IFNULL(tch.advantagechat,0) advantagechat, ta.user, td.`name` AS contName, IFNULL(td.logostr,\'\') logostr, td.qq AS contQq, IFNULL(td.compAlia,\'\') compAlia,  IFNULL(td.compName,\'\') compName, ' +
		'IFNULL(td.EcompName,\'\') EcompName, te.portName, tc.`name` AS induName, IFNULL(td.posi,\'\') posi, IFNULL(td.Eposi,\'\') Eposi, td.phon, IFNULL(td.addr,\'\') addr, IFNULL(td.Eaddr,\'\') Eaddr, ' +
		'td.mobi, td.mail, IF(DATEDIFF(NOW(),ta.platTime)<= 0,1,0) isPlat, IF(DATEDIFF(NOW(),ta.vipTime)<= 0,1,0) isVIP, IFNULL(ta.carrLabe,\'\') carrLabe, ' +
		'td.checked userVip, ta.booking, ta.freight, ta.qing, ta.shipSpace, ta.depaPort, ta.destPort, ta.serv, td.labe, td.xqlabe, td.balance, IFNULL(tfol.follow,0) follow, ' +
		'td.depositEnab, th.code5 depaCode5, ti.code5 destCode5, td.headlogo, IFNULL(td.headlogostr,\'\') headlogostr, td.comurl, IFNULL(tch.advantagechat,0) advantagechat, ' +
		'td.warn, td.VIPType, IFNULL(td.information,\'\') information, IFNULL(td.advinfo,\'\') advinfo, IF(td.VIPType <= substring(tm.Content,1,1),1,0) IFVideo, td.video, td.uservideo, ' +
		'CONCAT(tb.servName, \'-\', ifNull(th.portName, th1.lineName), \'-\', ifNull(ti.portName, ti1.lineName) ) content, IFNULL(ta.SType,0) SType, tre.mark, '+
		'DATEDIFF(IFNULL(ta.EventSType,DATE_ADD(Now(),INTERVAL -1 DAY) ),NOW()) IsEventSType, DATEDIFF(IFNULL(ta.ForSType,DATE_ADD(Now(),INTERVAL -1 DAY)),NOW()) IsForSType, ' +
		'IFNULL(tv.balance,0) vbalance, IFNULL(tch.groupid,0) groupid, IFNULL(tch.groupname,\'\') groupname, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail ' +
		'FROM wm_advantage AS ta ' +
		'INNER JOIN v_user AS td ON ta.`user` = td.`user` AND IFNULL(td.leav,0) <>1 ' +
		'LEFT JOIN wm_serv AS tb ON ta.serv = tb.serv ' +
		'LEFT JOIN wm_indu tc ON td.indu = tc.indu ' +
		'LEFT JOIN wm_port te ON td.`port` = te.`port` ' +
		'LEFT JOIN wm_port th ON ta.depaPort = th.`port` ' +
		'LEFT JOIN wm_line th1 ON ta.depaLine = th1.line '+
		'LEFT JOIN wm_port ti ON ta.destPort = ti.`port` ' +
		'LEFT JOIN wm_line ti1 ON ta.destLine = ti1.line '+
		'LEFT JOIN wm_evaluationStat ts on ta.`user` = ts.`user` ' +
		'LEFT JOIN wm_SysRemark tl ON tl.code = \'B\' ' +
		'LEFT JOIN wm_SysRemark tm ON tm.code = \'P\' ' +
		'LEFT JOIN v_balance tv on ta.user = tv.user AND tv.curr =1 '+
		'LEFT JOIN (select user,mark from wm_recommenditem where recommend=?) tre ON ta.user = tre.user  ' +
		'LEFT JOIN wm_follow tfol ON tfol.followuser=? AND tfol.followeduser=ta.`user` AND tfol.groupEnble=1 '+
		'LEFT JOIN wm_advantagechat tch ON ta.advantage = tch.advantage AND tch.groupEnble=1 AND tch.user = ? AND ?>0 ' +
		'LEFT JOIN wm_prov tpr ON ta.`user`=tpr.cont AND ta.serv = tpr.serv AND IFNULL(ta.depaport,0) = IFNULL(tpr.depaport,0) AND IFNULL(ta.destport,0) = IFNULL(tpr.destport,0) ' +
		'AND IFNULL(ta.depaline,0) = IFNULL(tpr.depaline,0) AND IFNULL(ta.destline,0) = IFNULL(tpr.destline,0) AND tpr.user = ? AND ?>0 ' +
		'LEFT JOIN wm_platUser tp ON ta.platUseruserAcco = tp.userAcco ' +
		'WHERE ta.enab = 1 AND ta.user > 0 AND ta.flag=1 '+
		'AND td.VIPType <= substring(tl.Content,1,1) ';
	param.push(recommend,user,user,user,user,user);
	if (recommend && recommend>0) {
		sql += 'AND (ta.advantage in (SELECT B.advantage FROM (select user from wm_recommenditem where recommend=?) A INNER JOIN (select user, Max(advantage) advantage FROM wm_advantage where flag=1 AND enab=1 GROUP BY user) B ON A.user=B.user)) ';
		param.push(recommend);
	}
	if (advaType == 1) {
		sql += ' AND ta.advaType = 1 ';
	} else {
		sql += ' AND ta.advaType = 0 ';
	}
	if (!isView && isView == '0') {
		sql += 'AND DATEDIFF(NOW(),ta.platTime)<= 0 ';
	}
	if (isPlat) {
		sql += 'AND IF(DATEDIFF(NOW(),ta.platTime)<= 0,1,0) = ? ';
		param.push(isPlat);
	}
	if (serv && serv != '0') {
		sql += 'AND ta.serv = ? ';
		param.push(serv);
	}
	if (depaPort && depaPort != '0') {
		sql +=
			'AND (ta.depaPort = ? OR ta.depaLine = (select line from wm_port where `port` = ?) OR (ta.depaPort = 0 AND ta.depaLine = 0) )';
		param.push(depaPort, depaPort);
	}
	if (destPort && destPort != '0') {
		sql +=
			'AND (ta.destPort = ? OR ta.destLine = (select line from wm_port where `port` = ?)  OR (ta.destPort = 0 AND ta.destLine = 0) )';
		param.push(destPort, destPort);
	}
	// if (carr && carr != '0'){
	// 	sql += 'AND ta.carr = ? ';
	// 	param.push(carr);
	// }
	if (booking == '1' || booking == true || booking == 'true') {
		sql += ' AND ta.booking = 1 ';
	}
	if (freight == '1' || freight == true || freight == 'true') {
		sql += ' AND ta.freight = 1 ';
	}
	if (qing == '1' || qing == true || qing == 'true') {
		sql += ' AND ta.qing = 1 ';
	}
	if (shipSpace == '1' || shipSpace == true || shipSpace == 'true') {
		sql += ' AND ta.shipSpace = 1 ';
	}
	//sql += ' ORDER BY IF(DATEDIFF(NOW(),ta.platTime)<= 0,1,0) DESC, IF(DATEDIFF(NOW(),ta.vipTime)<= 0,1,0) DESC, tg.fen DESC ';
	sql +=
		' ORDER BY IFNULL(ta.SType,0) DESC, IF(IFNULL(tch.advantagechat,0)>0,1,0) DESC, IF(IFNULL(tpr.prov,0)>0,1,0) DESC, td.VIPType, ta.level, ta.`user` ';
	
	// if (rowCount && rowCount != 0) {
	// 	sql += 'LIMIT ?, ? ';
	// 	if (!pageIndex) {
	// 		pageIndex = 1;
	// 	} 
	// 	param.push((pageIndex - 1) * rowCount);
	// 	param.push(parseInt(rowCount));
	// }
	//展示前20
	if (rowCount && rowCount != 0) {
		sql += 'LIMIT ?, ? ';
		if (!pageIndex)  {
			pageIndex = 1;
		} else if (pageIndex>5) {
			pageIndex = 5;
		}
		param.push((pageIndex - 1) * rowCount);
		param.push(parseInt(rowCount));
	}
	sql += ';';
	console.log(sql);
	mysql_query(sql, param, callback);
};

//运价详情
module.exports.getDispAdva = function(isView, advantage, callback) {
	var param = [];
	console.log('isView=' + isView);
	console.log('advantage=' + advantage);
	var sql = 'SELECT ta.advantage, ta.KeyFields, ta.user, td.`name` AS contName, td.qq AS contQq, td.comp, td.compAlia, td.balance, ' +
		'td.mobi, td.mail, td.labe, IF(DATEDIFF(NOW(),ta.platTime)<= 0,1,0) isPlat,  IF(td.VIPType>=0,1,0) isVIP, ' +
		'ta.booking, ta.freight, ta.qing, ta.shipSpace, IFNULL(ta.SType,0) SType, IFNULL(td.balance,0) score, ' +
		'th.code5 depaCode5, ti.code5 destCode5, td.posi, tb.`name` induName, IFNULL(td.comborndate,\'\') comborndate, IFNULL(td.compernum,0) compernum, ' +
		'ta.carrLabe, ta.depaPort, ta.destPort, ta.serv, tn.servName, td.addr, tc.portName userPort, td.warn, ' +
		'td.depositEnab, td.logo, td.compName, IF(td.VIPType <= substring(tp.Content,1,1),1,0) IFVideo, td.video, td.uservideo, ' +
		'td.headlogo, IFNULL(td.headlogostr,\'\') headlogostr, te.comurl, IFNULL(te.logostr,\'\') logostr, td.VIPType, '+
		'IFNULL(td.information,\'\') information, td.advinfo, td.advantagestr, td.demandstr, IFNULL(tvb.balance,0) vbalance, IFNULL(td.Payment,\'\') Payment ' +
		'FROM wm_advantage AS ta ' +
		'INNER JOIN v_user AS td ON ta.`user` = td.`user` ' +
		'LEFT JOIN wm_indu AS tb ON td.indu = tb.indu ' +
		'LEFT JOIN wm_port AS tc ON td.port = tc.port ' +
		'LEFT JOIN wm_serv AS tn ON tn.serv = ta.serv ' +
		'LEFT JOIN wm_comp AS te ON td.comp = te.comp ' +
		'LEFT JOIN wm_port th ON ta.depaPort = th.`port` ' +
		'LEFT JOIN wm_port ti ON ta.destPort = ti.`port` ' +
		'LEFT JOIN wm_SysRemark ts ON ts.code = \'B\' ' +
		'LEFT JOIN wm_SysRemark tp ON tp.code = \'P\' ' +
		'LEFT JOIN v_balance tvb on ta.user = tvb.user AND tvb.curr =1 '+
		'WHERE ta.enab = 1 AND ta.user > 0 AND ta.advantage = ? AND td.VIPType <= substring(ts.Content,1,1) ';
	param.push(advantage);
	if (!isView && isView == '0') {
		sql += 'AND DATEDIFF(NOW(),ta.platTime)<= 0 ';
	}
	sql += ';';
	mysql_query(sql, param, callback);
};

//运价分享
module.exports.getDispAdvaByKeyFields = function(KeyFields, callback) {
	var param = [];
	console.log('KeyFields=' + KeyFields);
	var sql = 'SELECT ta.advantage, ta.KeyFields, ta.user, td.`name` AS contName, td.qq AS contQq, td.compAlia, td.balance, ' +
		'td.mobi, td.mail, td.labe, IF(DATEDIFF(NOW(),ta.platTime)<= 0,1,0) isPlat, IF(td.VIPType>=0,1,0) isVIP, ta.level, ' +
		'ta.booking, ta.freight, ta.qing, ta.shipSpace, IFNULL(ta.SType,0) SType, IFNULL(tvb.balance,0) vbalance, IFNULL(td.Payment,\'\') Payment, ' +
		'th.code5 depaCode5, ti.code5 destCode5, td.posi, tb.`name` induName, substring(tel.Content,1,1) IsScanTelVIPType, ' +
		'ta.carrLabe, ta.depaPort, ta.destPort, ta.serv, tn.servName, td.addr, tc.portName userPort, td.warn, ' +
		'td.depositEnab, td.logo, td.compName, IF(td.VIPType <= substring(tp.Content,1,1),1,0) IFVideo, td.video, td.uservideo, ' +
		'td.headlogo, IFNULL(td.headlogostr,\'\') headlogostr, te.comurl, IFNULL(te.logostr,\'\') logostr, td.VIPType, ' +
		'IFNULL(td.information,\'\') information, td.advinfo, td.advantagestr, td.demandstr ' +
		'FROM wm_advantage AS ta ' +
		'INNER JOIN v_user AS td ON ta.`user` = td.`user` ' +
		'LEFT JOIN wm_indu AS tb ON td.indu = tb.indu ' +
		'LEFT JOIN wm_port AS tc ON td.port = tc.port ' +
		'LEFT JOIN wm_serv AS tn ON tn.serv = ta.serv ' +
		'LEFT JOIN wm_comp AS te ON td.comp = te.comp ' +
		'LEFT JOIN wm_port th ON ta.depaPort = th.`port` ' +
		'LEFT JOIN wm_port ti ON ta.destPort = ti.`port` ' +
		'LEFT JOIN wm_SysRemark ts ON ts.code = \'B\' ' +
		'LEFT JOIN wm_SysRemark tp ON tp.code = \'P\' ' +
		'LEFT JOIN wm_SysRemark tel ON tel.code = \'TEL\' '+
		'LEFT JOIN v_balance tvb on ta.user = tvb.user AND tvb.curr =1 '+
		'WHERE ta.enab = 1 AND ta.user > 0 AND ta.KeyFields = ?;';
	param.push(KeyFields);
	mysql_query(sql, param, callback);
};

//运价详情(评价)
module.exports.getDispAdvaScor = function(isView, adva, callback) {
	var param = [];
	var sql =
		'SELECT tg.scor, tg.scorDet, tg.scorTime FROM wm_adva ta LEFT JOIN wm_platAdva AS tb ON ta.adva = tb.adva ' +
		'INNER JOIN (SELECT tb.repler, ta.serv, ta.depaPort, ta.destPort, tb.carr, tb.scor, tb.scorDet, tb.scorTime ' +
		'FROM wm_enqu ta INNER JOIN wm_repl tb ON ta.enqu = tb.enqu WHERE tb.repler > 0) tg ' +
		'ON ta.`user` = tg.repler AND ta.depaPort = tg.depaPort AND ta.serv = tg.serv AND ' +
		'((ta.destPort = tg.destPort AND ta.carr = tg.carr AND ta.advaType <>1) OR (ta.advaType = 1)) WHERE ta.adva = ? ';
	param.push(adva);
	if (!isView && isView == '0') {
		sql += 'AND tb.adva > 0 ';
	}
	sql += 'ORDER BY tg.scorTime DESC LIMIT 100;';
	mysql_query(sql, param, callback);
};

//服务列表行数
module.exports.getDispContCount = function(isView, isPlat, serv, servOpti, port, compName, callback) {
	var param = []; //极限20条展示
	var sql = 'SELECT IF(COUNT(ta.cont)>IFNULL(SUBSTRING(tbb.Content, 7, 2), 20),IFNULL(SUBSTRING(tbb.Content, 7, 2), 20), COUNT(ta.cont))+0 AS totalRows FROM wm_cont AS ta ' +
		'INNER JOIN v_user AS td ON ta.`user` = td.`user` AND IFNULL(td.leav,0) <>1 ' +
		'LEFT JOIN wm_SysRemark tl ON tl.code = \'F\' ' +
		'LEFT JOIN wm_SysRemark tbb ON tbb.code = \'BB\' ' +
		'WHERE ta.enab = 1 AND ta.user > 0  '+
		'AND td.VIPType <= substring(tl.Content,1,1) ';
	if (!isView && isView == '0') {
		sql += 'AND DATEDIFF(NOW(),ta.platTime)<= 0 ';
	}
	if (compName && compName != '') {
		compName = '%' + compName + '%';
		sql += 'AND (td.compName like ?) ';
		param.push(compName);
	}
	if (isPlat) {
		sql += 'AND IF(DATEDIFF(NOW(),ta.platTime)<= 0,1,0) = ? ';
		param.push(isPlat);
	}
	if (serv && serv != '0') {
		sql += 'AND ta.serv = ? ';
		param.push(serv);
	}
	if (servOpti && servOpti != '0') {
		sql += 'AND ta.servOpti = ? ';
		param.push(servOpti);
	}
	if (port && port != '0') {
		sql += 'AND ta.port = ? ';
		param.push(port);
	}
	sql += ';';
	mysql_query(sql, param, callback);
};

//服务列表
module.exports.getDispConts = function(rowCount, pageIndex, recommend, user, isView, isPlat, serv, servOpti, port, compName,
callback) {
	var param = [];
	var sql = 'SELECT ta.cont, ta.KeyFields, IFNULL(tch.contchat,0) contchat, ta.user, td.`name` AS contName, td.qq AS contQq, ' +
		'IFNULL(td.compAlia,\'\') compAlia,  IFNULL(td.compName,\'\') compName, ' +
		'IFNULL(td.EcompName,\'\') EcompName, tc.portName, tb.`name` AS induName, IFNULL(td.posi,\'\') posi, IFNULL(td.Eposi,\'\') Eposi, td.phon, IFNULL(td.addr,\'\') addr, IFNULL(td.Eaddr,\'\') Eaddr, ' +
		'td.mobi, td.balance, td.mail, td.labe, IF(DATEDIFF(NOW(),ta.platTime)<= 0,1,0) isPlat, IF(DATEDIFF(NOW(),ta.vipTime)<= 0,1,0) isVIP,  ' +
		'ta.serv, tn.servName, ta.servOpti, top.name servOptiName, ta.port, IFNULL(tfol.follow,0) follow, ' +
		'td.headlogo, IFNULL(td.headlogostr,\'\') headlogostr, IFNULL(td.logostr,\'\') logostr, td.comurl, IF(td.VIPType <= substring(tm.Content,1,1),1,0) IFVideo, td.video, td.video, td.uservideo, ' +
		'td.warn, td.VIPType, IFNULL(td.information,\'\') information, td.advinfo, IFNULL(tch.contchat,0) contchat, ' +
		'DATEDIFF(IFNULL(ta.EventSType,DATE_ADD(Now(),INTERVAL -1 DAY) ),NOW()) IsEventSType, DATEDIFF(IFNULL(ta.ForSType,DATE_ADD(Now(),INTERVAL -1 DAY)),NOW()) IsForSType, ' +
		'CONCAT(tn.servName, \'-\', top.name, \'-\', tc.portName) content, IFNULL(ta.SType,0) SType, IFNULL(ta.YsLabe,\'\') YsLabe, tre.mark, '+
		'IFNULL(tv.balance,0) vbalance, IFNULL(tch.groupid,0) groupid, IFNULL(tch.groupname,\'\') groupname, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail ' +
		'FROM wm_cont AS ta ' +
		'INNER JOIN v_user AS td ON ta.`user` = td.`user` AND IFNULL(td.leav,0) <>1 ' +
		'LEFT JOIN wm_indu AS tb ON td.indu = tb.indu ' +
		'LEFT JOIN wm_comp AS te ON td.comp = te.comp ' +
		'LEFT JOIN wm_serv AS tn ON tn.serv = ta.serv ' +
		'LEFT JOIN wm_servOpti AS top ON top.servOpti = ta.servOpti ' +
		'LEFT JOIN wm_port AS tc ON td.port = tc.port ' +
		'LEFT JOIN wm_evaluationStat ts on ta.`user` = ts.`user` ' +
		'LEFT JOIN wm_SysRemark tl ON tl.code = \'F\' ' +
		'LEFT JOIN wm_SysRemark tm ON tm.code = \'P\' ' +
		'LEFT JOIN v_balance tv on ta.user = tv.user AND tv.curr =1 '+
		'LEFT JOIN (select user,mark from wm_recommenditem where recommend=?) tre ON ta.user = tre.user  ' +
		'LEFT JOIN wm_follow tfol ON tfol.followuser=? AND tfol.followeduser=ta.`user` AND tfol.groupEnble=1 '+
		'LEFT JOIN wm_contchat tch ON ta.cont = tch.cont AND tch.groupEnble=1 and tch.user = ? AND ?>0 ' +
		'LEFT JOIN wm_platUser tp ON ta.platUseruserAcco = tp.userAcco ' +
		'WHERE ta.enab = 1 AND ta.user > 0  '+
		'AND td.VIPType <= substring(tl.Content,1,1) ';
		param.push(recommend,user,user,user);
	if (recommend && recommend>0) {
		sql += 'AND (ta.cont in (SELECT B.cont FROM (select user from wm_recommenditem where recommend=?) A INNER JOIN (select user, Max(cont) cont FROM wm_cont WHERE enab=1 GROUP BY user) B ON A.user=B.user)) ';
		param.push(recommend);
	}
	if (!isView && isView == '0') {
		sql += 'AND DATEDIFF(NOW(),ta.platTime)<= 0 ';
	}
	if (compName && compName != '') {
		compName = '%' + compName + '%';
		sql += 'AND (td.compName like ?) ';
		param.push(compName);
	}
	if (isPlat) {
		sql += 'AND IF(DATEDIFF(NOW(),ta.platTime)<= 0,1,0) = ? ';
		param.push(isPlat);
	}
	if (serv && serv != '0') {
		sql += 'AND ta.serv = ? ';
		param.push(serv);
	}
	if (servOpti && servOpti != '0') {
		sql += 'AND ta.servOpti = ? ';
		param.push(servOpti);
	}
	if (port && port != '0') {
		sql += 'AND ta.port = ? ';
		param.push(port);
	}
	//sql += 'ORDER BY IF(DATEDIFF(NOW(),ta.platTime)<= 0,1,0) DESC, IF(DATEDIFF(NOW(),ta.vipTime)<= 0,1,0) DESC, tf.fen DESC ';
	sql += ' ORDER BY IFNULL(ta.SType,0) DESC, IF(IFNULL(tch.contchat,0)>0,1,0) DESC, td.VIPType, ta.`user` ';
	// if (rowCount && rowCount != 0) {
	// 	sql += 'LIMIT ?, ? ';
	// 	if (!pageIndex) {
	// 		pageIndex = 1;
	// 	}
	// 	param.push((pageIndex - 1) * rowCount);
	// 	param.push(parseInt(rowCount));
	// }
	if (rowCount && rowCount != 0) {
		sql += 'LIMIT ?, ? ';
		if (!pageIndex) {
			pageIndex = 1;
		} else if (pageIndex>5) {
			pageIndex = 5;
		}
		param.push((pageIndex - 1) * rowCount);
		param.push(parseInt(rowCount));
	}
	sql += ';';
	console.log(sql);
	mysql_query(sql, param, callback);
};

//服务详情
module.exports.getDispCont = function(isView, cont, callback) {
	var param = [];
	var sql = 'SELECT ta.cont, ta.KeyFields, ta.user, td.`name` AS contName, td.qq AS contQq, td.comp, td.compAlia, ' +
		'td.mobi, td.mail, ta.labe, IF(DATEDIFF(NOW(),ta.platTime)<= 0,1,0) isPlat, IF(td.VIPType>=0,1,0) isVIP, ' +
		'td.posi, td.balance, tb.`name` induName, td.addr, IFNULL(ta.SType,0) SType, ta.YsLabe, ' +
		'ta.serv, tn.servName, ta.servOpti, tm.name servOptiName, ta.port, tc.portName userPort, td.warn, ' +
		'td.depositEnab, td.logo,  td.compName, IF(td.VIPType <= substring(tp.Content,1,1),1,0) IFVideo, td.video, td.uservideo, ' +
		'td.headlogo, IFNULL(td.headlogostr,\'\') headlogostr, IFNULL(td.logostr,\'\') logostr, td.comurl, td.VIPType, '+
		'IFNULL(td.information,\'\') information, td.advinfo, td.advantagestr, td.demandstr, IFNULL(tvb.balance,0) vbalance, IFNULL(td.Payment,\'\') Payment ' +
		'FROM wm_cont AS ta ' +
		'INNER JOIN v_user AS td ON ta.`user` = td.`user` ' +
		'LEFT JOIN wm_indu AS tb ON td.indu = tb.indu ' +
		'LEFT JOIN wm_port AS tc ON td.port = tc.port ' +
		'LEFT JOIN wm_comp AS te ON td.comp = te.comp ' +
		'LEFT JOIN wm_serv AS tn ON tn.serv = ta.serv ' +
		'LEFT JOIN wm_servOpti AS tm ON tm.servOpti = ta.servOpti ' +
		'LEFT JOIN wm_SysRemark ts ON ts.code = \'F\' ' +
		'LEFT JOIN wm_SysRemark tp ON tp.code = \'P\' ' +
		'LEFT JOIN v_balance tvb on ta.user = tvb.user AND tvb.curr = 1 '+
		'WHERE td.VIPType <= substring(ts.Content,1,1) AND ta.enab = 1 AND ta.cont = ? ';
	param.push(cont);
	if (!isView && isView == '0') {
		sql += 'AND DATEDIFF(NOW(),ta.platTime)<= 0 ';
	}
	sql += ';';
	mysql_query(sql, param, callback);
};

//服务分享
module.exports.getDispContByKeyFields = function(KeyFields, callback) {
	var param = [];
	var sql = 'SELECT ta.cont, ta.KeyFields, ta.user, td.`name` AS contName, td.qq AS contQq, td.compAlia, ' +
		'td.mobi, td.mail, ta.labe, IF(DATEDIFF(NOW(),ta.platTime)<= 0,1,0) isPlat, IF(td.VIPType>=0,1,0) isVIP, ' +
		'td.posi, td.balance, tb.`name` induName, td.addr, IFNULL(ta.SType,0) SType, ta.YsLabe, substring(tel.Content,1,1) IsScanTelVIPType, ' +
		'ta.serv, tn.servName, ta.servOpti, tm.name servOptiName, ta.port, tc.portName userPort, td.warn, ' +
		'td.depositEnab, td.logo,  td.compName, IF(td.VIPType <= substring(tp.Content,1,1),1,0) IFVideo, td.video, td.uservideo, ' +
		'td.headlogo, IFNULL(td.headlogostr,\'\') headlogostr, IFNULL(td.logostr,\'\') logostr, td.comurl, td.VIPType, '+
		'IFNULL(td.information,\'\') information, td.advinfo, td.advantagestr, td.demandstr, IFNULL(tvb.balance,0) vbalance, IFNULL(td.Payment,\'\') Payment ' +
		'FROM wm_cont AS ta ' +
		'INNER JOIN v_user AS td ON ta.`user` = td.`user` ' +
		'LEFT JOIN wm_indu AS tb ON td.indu = tb.indu ' +
		'LEFT JOIN wm_port AS tc ON td.port = tc.port ' +
		'LEFT JOIN wm_comp AS te ON td.comp = te.comp ' +
		'LEFT JOIN wm_serv AS tn ON tn.serv = ta.serv ' +
		'LEFT JOIN wm_servOpti AS tm ON tm.servOpti = ta.servOpti ' +
		'LEFT JOIN wm_SysRemark ts ON ts.code = \'F\' ' +
		'LEFT JOIN wm_SysRemark tp ON tp.code = \'P\' ' +
		'LEFT JOIN wm_SysRemark tel ON tel.code = \'TEL\' '+
		'LEFT JOIN v_balance tvb on ta.user = tvb.user AND tvb.curr =1 '+
		'WHERE ta.enab = 1 AND ta.KeyFields = ?;';
	param.push(KeyFields);
	mysql_query(sql, param, callback);
};

//服务详情（评分）
module.exports.getDispContScor = function(isView, cont, callback) {
	var param = [];
	var sql =
		'SELECT tf.scor, tf.scorDet, tf.scorTime FROM wm_cont AS ta LEFT JOIN wm_platCont AS tb ON ta.cont = tb.cont ' +
		'INNER JOIN (SELECT tb.resper, ta.serv, ta.servOpti, ta.`port`, tb.scor, tb.scorDet, tb.scorTime FROM wm_cons ta ' +
		'INNER JOIN wm_resp tb ON ta.cons = tb.cons WHERE tb.resper > 0 ) tf ' +
		'ON ta.`user` = tf.resper AND ta.serv = tf.serv AND ta.servOpti = tf.servOpti AND ta.`port` = tf.`port` WHERE ta.cont = ? ';
	param.push(cont);
	if (!isView && isView == '0') {
		sql += 'AND tb.cont > 0 ';
	}
	sql += ';';
	mysql_query(sql, param, callback);
};

//会员列表行数
module.exports.getDispVipCount = function(userAcco, compName, name, indu, port, certNo, addr, callback) {
	var param = [];
	var sql = 'SELECT COUNT(ta.user) AS totalRows FROM wm_VIP ta ' +
		'INNER JOIN wm_comp tc ON ta.comp = tc.comp AND ta.memb=tc.memb '+
		'INNER JOIN v_user tb ON (tc.admi = tb.admi) AND IFNULL(tb.leav,0) <>1  ' +
		'LEFT JOIN wm_indu td ON tb.indu = td.indu ' +
		'LEFT JOIN wm_port tf ON tb.`port` = tf.`port` ' +
		'LEFT JOIN wm_SysRemark ts ON ts.code = \'V\' ' +
		'WHERE DATEDIFF(NOW(),ta.startTime) >= 0 AND DATEDIFF(NOW(),ta.endTime) <= 0 AND ta.checked > 0 ' +
		'AND tb.VIPType <= substring(ts.Content,1,1) ';
	if (userAcco) {
		sql += 'AND (tb.userAcco = ? OR tb.mobi = ?) ';
		param.push(userAcco, userAcco);
	}
	if (compName && compName != '') {
		compName = '%' + compName + '%';
		sql += 'AND (tb.compName like ? OR tb.compAlia like ? ) ';
		param.push(compName,compName);
	}
	if (name) {
		sql += 'AND (tb.`name` = ?) ';
		param.push(name);
	}
	if (indu && indu != '0') {
		sql += 'AND (td.indu = ?) ';
		param.push(indu);
	}
	if (port && port != '0') {
		sql += 'AND (tf.port = ?) ';
		param.push(port);
	}
	if (certNo && certNo != '0') {
		sql += 'AND (tb.certNo = ?) ';
		param.push(certNo);
	}
	if (addr) {
		addr = '%' + addr + '%';
		sql += 'AND tb.addr LIKE ? ';
		param.push(addr);
	}
	sql += ';';
	console.log(sql);
	mysql_query(sql, param, callback);
};

//会员列表
module.exports.getDispVips = function(rowCount, pageIndex, recommend, user,  userAcco, compName, name, indu, port, certNo, addr,
	callback) {
	var param = [];
	console.log('user=' + user);
	var sql =
		'SELECT tb.`user`, tb.KeyFields, IFNULL(tch.userchat,0) userchat, tb.comp, tb.userAcco, tb.`name`, tb.qq, IFNULL(tb.compAlia,\'\') compAlia, tb.compName, tb.EcompName, tb.labe, tb.xqlabe, tb.balance, ' +
		'tb.certNo, td.`name` induName, tf.portName, tb.depositEnab, tf.chsName, tb.mobi, tb.posi, tb.phon, tb.mail, tb.addr, tb.Eaddr, tb.logo, IFNULL(tb.headlogostr,\'\') headlogostr, IFNULL(tb.logostr,\'\') logostr, ' +
		'tb.warn, tb.comurl, IFNULL(tb.information,\'\') information, tb.advinfo, tb.licestr, tb.invoicecompName, tb.invoiceEcompName, tb.invoiceAdd, tb.invoiceEAdd, tb.advantagestr, tb.demandstr, ' +
		'tb.RMBbank, tb.RMBbankNo, tb.USDbank, tb.USDbankNo, tb.TaxNo, tb.mailadd, tb.IsGtaxpayer, tb.QcabDisp, tb.GcabDisp, tb.QservDisp, tb.GservDisp, IFNULL(tb.Payment,\'\') Payment, ' +
		'substring(ts.Content,1,1) ShowVIPType, tb.VIPType, IF(tb.VIPType <= substring(tm.Content,1,1),1,0) IFVideo, tb.video, tb.uservideo, IFNULL(tfol.follow,0) follow, IFNULL(tv.balance,0) vbalance, ' +
		'IFNULL(tre.recommenditem,0) recommenditem, IFNULL(tre.mark,\'\') mark, IFNULL(tch.groupid,0) groupid, IFNULL(tch.groupname,\'\') groupname, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail ' +
		'FROM wm_VIP ta ' +
		'INNER JOIN wm_comp tc ON ta.comp = tc.comp AND ta.memb=tc.memb '+
		'INNER JOIN v_user tb ON (tc.admi = tb.admi) AND IFNULL(tb.leav,0) <>1 ' +
		'LEFT JOIN wm_indu td ON tb.indu = td.indu ' +
		'LEFT JOIN wm_port tf ON tb.`port` = tf.`port` ' +
		'LEFT JOIN wm_SysRemark ts ON ts.code = \'V\' ' +
		'LEFT JOIN wm_SysRemark tm ON tm.code = \'P\' ' +
		'LEFT JOIN v_balance tv on ta.user = tv.user AND tv.curr =1 '+
		'LEFT JOIN (select recommenditem,user,mark from wm_recommenditem where recommend=?) tre ON tb.user = tre.user ' +
		'LEFT JOIN wm_follow tfol ON tfol.followuser=? AND tfol.followeduser=tb.`user` AND tfol.groupEnble=1 '+
		'LEFT JOIN wm_userchat tch ON tb.user = tch.user and tch.linkuser = ? and ?>0 and tch.groupEnble=1 ' +
		'LEFT JOIN (select platUser, userAcco, mobi, email FROM wm_platUser WHERE IsBBVip=1 Limit 1) tp ON 1=1 ' +
		'WHERE DATEDIFF(NOW(),ta.startTime) >= 0 AND DATEDIFF(NOW(),ta.endTime) <= 0 AND ta.checked > 0 ' +
		'AND (tb.VIPType <= substring(ts.Content,1,1) OR tb.VIPType >= substring(ts.Content,2,1)) ';
	param.push(recommend,user,user,user);
	if (userAcco) {
		sql += 'AND (tb.userAcco = ? OR tb.mobi = ?) ';
		param.push(userAcco, userAcco);
	}
	if (recommend && recommend>0) {
		sql += 'AND (tb.user in (select user from wm_recommenditem where recommend=?)) ';
		param.push(recommend);
	}
	
	if (compName && compName != '') {
		compName = '%' + compName + '%';
		sql += 'AND (tb.compName like ? OR tb.compAlia like ? ) ';
		param.push(compName,compName);
	}
	if (name) {
		sql += 'AND (tb.`name` = ?) ';
		param.push(name);
	}
	if (indu && indu != '0') {
		sql += 'AND (td.indu = ?) ';
		param.push(indu);
	}
	if (port && port != '0') {
		sql += 'AND (tf.port = ?) ';
		param.push(port);
	}
	if (certNo && certNo != '0') {
		sql += 'AND (tb.certNo = ?) ';
		param.push(certNo);
	}
	if (addr) {
		addr = '%' + addr + '%';
		sql += 'AND tb.addr LIKE ? ';
		param.push(addr);
	}
	sql += 'ORDER BY IFNULL(tre.recommenditem,0), tb.VIPType, CONVERT(tb.compName USING gbk )  ';
	if (rowCount && rowCount != 0) {
		sql += ' LIMIT  ?, ? ';
		if (!pageIndex) {
			pageIndex = 1;
		}
		param.push((pageIndex - 1) * rowCount);
		param.push(parseInt(rowCount));
	}
	sql += ';';
	console.log(sql);
	mysql_query(sql, param, callback);
};

//黑名单列表行数
module.exports.getBlackCount = function(guar, userAcco, compAlia, mobi, listType, callback) {
	var param = [];
	var sql = 'SELECT COUNT(ta.blacklist) AS totalRows FROM wm_blacklist ta ' +
		'INNER JOIN wm_user tb ON ta.`user` = tb.`user` ' +
		'LEFT JOIN wm_comp tc ON ta.comp = tc.comp ' +
		'WHERE TIMESTAMPDIFF(SECOND,ta.startTime,NOW()) > 0 AND TIMESTAMPDIFF(SECOND,ta.expiTime,NOW()) < 0 ';
	if (guar) {
		sql += 'AND ta.guar = ? ';
		param.push(guar);
	}
	if (userAcco) {
		sql += 'AND tb.userAcco = ? ';
		param.push(userAcco);
	}
	if (compAlia) {
		sql += 'AND IFNULL(tc.compAlia,tb.compAlia) = ? ';
		param.push(compAlia);
	}
	if (mobi) {
		sql += 'AND tb.mobi = ? ';
		param.push(mobi);
	}
	if (listType && listType != '0') {
		sql += 'AND ta.listType = ? ';
		param.push(listType);
	}
	sql += ';';
	mysql_query(sql, param, callback);
};

//黑名单列表
module.exports.getBlacks = function(rowCount, pageIndex, guar, userAcco, compAlia, mobi, listType, callback) {
	var param = [];
	var sql =
		'SELECT ta.`user`, ta.guar, tb.userAcco, tb.`name`, tb.qq, tb.mobi, IFNULL(tc.compAlia,tb.compAlia) compAlia, ' +
		'ta.startTime, ta.listType FROM wm_blacklist ta INNER JOIN wm_user tb ON ta.`user` = tb.`user` ' +
		'LEFT JOIN wm_comp tc ON ta.comp = tc.comp ' +
		'WHERE TIMESTAMPDIFF(SECOND,ta.startTime,NOW()) > 0 AND TIMESTAMPDIFF(SECOND,ta.expiTime,NOW()) < 0 ';
	if (guar) {
		sql += 'AND ta.guar = ? ';
		param.push(guar);
	}
	if (userAcco) {
		sql += 'AND tb.userAcco = ? ';
		param.push(userAcco);
	}
	if (compAlia) {
		sql += 'AND IFNULL(tc.compAlia,tb.compAlia) = ? ';
		param.push(compAlia);
	}
	if (mobi) {
		sql += 'AND tb.mobi = ? ';
		param.push(mobi);
	}
	if (listType && listType != '0') {
		sql += 'AND ta.listType = ? ';
		param.push(listType);
	}
	sql += 'ORDER BY ta.blacklist DESC ';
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

module.exports.getViewPerm = function(userName, code, callback) {
	var param = [];
	console.log('userName=' + userName);
	console.log('code=' + code);
	var sql = 'SELECT ta.user,ta.userAcco,ta.VIPType,substring(ts.Content,2,1), ' +
		'IF(ta.VIPType <= substring(ts.Content,3,1),1,0) ISUser, ' +
		'IF(ta.VIPType <= substring(ts.Content,4,1),1,0) ISLish, ' +
		'IF(ta.VIPType <= substring(ts.Content,5,1),1,0) ISEV ' +
		'from v_user ta ' +
		'INNER JOIN wm_SysRemark ts ON code = ? ' +
		'WHERE ta.VIPType <= substring(ts.Content,2,1) AND ta.userAcco = ?;';
	param.push(code, userName);
	mysql_query(sql, param, callback);
}

module.exports.getViewPermV = function(userName, callback) {
	var param = [];
	var sql = 'SELECT ta.user,ta.userAcco, ta.ISUser, ta.ISEV, ta.ISIM, ta.ISHUser,  ta.ISHEV, ta.ISHIM ' +
		'from v_userByV ta ' +
		'WHERE  ta.userAcco = ?;';
	param.push(userName);
	mysql_query(sql, param, callback);
}

module.exports.getViewPermB = function(userName, callback) {
	var param = [];
	var sql = 'SELECT ta.user,ta.userAcco, ta.enqu, ta.ISUser, ta.ISEV, ta.ISIM, ta.ISHUser,  ta.ISHEV, ta.ISHIM ' +
		'from v_userByB ta ' +
		'WHERE  ta.userAcco = ?;';
	param.push(userName);
	mysql_query(sql, param, callback);
}

module.exports.getViewPermF = function(userName, callback) {
	var param = [];
	var sql = 'SELECT ta.user,ta.userAcco, ta.ISUser, ta.ISEV, ta.ISIM, ta.ISHUser, ta.ISHEV, ta.ISHIM ' +
		'from v_userByF ta ' +
		'WHERE  ta.userAcco = ?;';
	param.push(userName);
	mysql_query(sql, param, callback);
}

module.exports.getViewPermC = function(user, callback) {
	console.log('user='+user);
	var param = [];
	var sql = 'SELECT ta.user,ta.userAcco, IFNULL(timestampDiff(DAY, Now(), ta.CusDate),-1) IsCus ' +
		'from wm_user ta ' +
		'WHERE  ta.user = ?;';
	param.push(user);
	mysql_query(sql, param, callback);
}

module.exports.getEnqus = function(enquer, callback) {
	var param = [];
	var sql = 'select ta.simpenqu ID, ta.serv, tb.servName,  ta.enquer, ta.carr,  ta.carrLabe,' +
		'ta.enquTime, ta.depaPort, tc.portName depaPortName, ta.destPort, td.portName destPortName, IF(ta.IsEv=1,1,0) IsZB ' +
		'from wm_simpenqu ta ' +
		'left join wm_serv tb on ta.serv = tb.serv ' +
		'left join wm_port tc on ta.depaPort = tc.port ' +
		'left join wm_port td on ta.destPort = td.port ' +
		'left join wm_carr te on ta.carr = te.carr ' +
		'where ta.enquer = ?  ' +
		'union all ' +
		'select ta.simpcabDisp ID, ta.serv, tb.servName, ta.reqUser, ta.carr, te.carrName, ' +
		'ta.BuyTime enquTime, ta.depaPort, tc.portName depaPortName, ta.destPort, td.portName destPortName, IF(ta.reqUser>0,1,0) IsZB  from wm_simpcabDisp ta ' +
		'left join v_user tv on ta.resUser = tv.user ' +
		'left join wm_serv tb on ta.serv = tb.serv ' +
		'left join wm_port tc on ta.depaPort = tc.port ' +
		'left join wm_port td on ta.destPort = td.port ' +
		'left join wm_carr te on ta.carr = te.carr ' +
		'where ta.reqUser = ? ' +
		'order by enquTime desc limit 5; ';
	param.push(enquer, enquer);

	mysql_query(sql, param, callback);
};

module.exports.GetCustomsCount = function(user, serv, depaPort, depaLine, destPort, destLine, callback) {
	var param = [];
	var sql = 'select COUNT(distinct user) AS totalRows  from ( '+
		'select ta.enquer user, IFNULL(tch.cususerchat,0) cususerchat, tv.name contName, tv.compAlia, ta.carrLabe, ' +
		'ta.enquTime, ta.serv, tb.servName, ta.depaPort, tc.portName depaPortName, ta.destPort, td.portName destPortName, '+
		'IF(ta.IsEv=1,1,0) IsEv, tev.enqucount, tev.receorders, tev.dealorders, tevz.allreceorders, tevz.alldealorders, IF(substring(tm.Content,1,1) > IFNULL(tsc.cusc,0),1,0) IsEa ' +
		'from wm_simpenqu ta ' +
		'left join wm_serv tb on ta.serv = tb.serv ' +
		'left join wm_port tc on ta.depaPort = tc.port ' +
		'left join wm_port td on ta.destPort = td.port ' +
		'left join v_user tv on ta.enquer = tv.user '+
		'left join wm_cususerchat tch ON ta.enquer = tch.user AND tch.IsEv=-1 AND tch.linkuser = ? ' +
		'left join wm_EvalClassStat tev ON ta.enquer = tev.user AND ta.serv = tev.serv AND ta.depaPort = tev.depaPort AND ta.destPort = tev.destPort ' +
		'left join (select user, sum(receorders) allreceorders, sum(dealorders) alldealorders from wm_EvalClassStat group by user) tevz ON ta.enquer = tevz.user '+
		'left join (select user, count(1) cusc from wm_cususerchat where DATEDIFF(NOW(),createtime) = 0 group by user) tsc ON tsc.user = ta.enquer '+
		'left join wm_SysRemark tm ON tm.code = \'CUS\' ' +
		'where ta.serv = ? AND (tev.enqucount>0 OR tev.dealorders>0) '+
		'AND (ta.depaPort = ? OR ta.depaPort in (select port from wm_port where line =?) ) ' +
		'AND (ta.destPort = ? OR ta.destPort in (select port from wm_port where line =?) ) ' +
		'union all ' +
		'select ta.enquer user, IFNULL(tch.cususerchat,0) cususerchat, tv.name contName, tv.compAlia, ta.carrLabe, ' +
		'ta.enquTime, ta.serv, tb.servName, ta.depaPort, tc.portName depaPortName, ta.destPort, td.portName destPortName, '+
		'IF(ta.IsEv=1,1,0) IsEv, tev.enqucount, tev.receorders, tev.dealorders, tevz.allreceorders, tevz.alldealorders, IF(substring(tm.Content,1,1) > IFNULL(tsc.cusc,0),1,0) IsEa ' +
		'from wm_oneByone ta ' +
		'left join wm_serv tb on ta.serv = tb.serv ' +
		'left join wm_port tc on ta.depaPort = tc.port ' +
		'left join wm_port td on ta.destPort = td.port ' +
		'left join v_user tv on ta.enquer = tv.user '+
		'left join wm_cususerchat tch ON ta.enquer = tch.user AND tch.IsEv=-1 AND tch.linkuser = ? ' +
		'left join wm_EvalClassStat tev ON ta.enquer = tev.user AND ta.serv = tev.serv AND ta.depaPort = tev.depaPort AND ta.destPort = tev.destPort ' +
		'left join (select user, sum(receorders) allreceorders, sum(dealorders) alldealorders from wm_EvalClassStat group by user) tevz ON ta.enquer = tevz.user '+
		'left join (select user, count(1) cusc from wm_cususerchat where DATEDIFF(NOW(),createtime) = 0 group by user) tsc ON tsc.user = ta.enquer '+
		'left join wm_SysRemark tm ON tm.code = \'CUS\' ' +
		'where ta.serv = ? AND (tev.enqucount>0 OR tev.dealorders>0) '+
		'AND (ta.depaPort = ? OR ta.depaPort in (select port from wm_port where line =?) ) ' +
		'AND (ta.destPort = ? OR ta.destPort in (select port from wm_port where line =?) ) ' +
		') M;';
		param.push(user, serv, depaPort, depaLine, destPort, destLine, user, serv, depaPort, depaLine, destPort, destLine);
	//sql += ';';
	mysql_query(sql, param, callback);
}

module.exports.GetCustoms = function(rowCount, pageIndex, user, serv, depaPort, depaLine, destPort, destLine, callback) {
	var param = [];
	var sql = 'select distinct user, cususerchat, contName, compAlia, enqucount, receorders, dealorders, allreceorders, alldealorders, content, IsEa  from ( '+
		'select ta.enquer user, IFNULL(tch.cususerchat,0) cususerchat, tv.name contName, tv.compAlia, ta.carrLabe, ' +
		'ta.enquTime, ta.serv, tb.servName, ta.depaPort, tc.portName depaPortName, ta.destPort, td.portName destPortName, '+
		'IF(ta.IsEv=1,1,0) IsEv, tev.enqucount, tev.receorders, tev.dealorders, tevz.allreceorders, tevz.alldealorders, '+
		'CONCAT(tb.servName, \'-\', tc.portName, \'-\', td.portName ) content, ' +
		'IF(substring(tm.Content,1,1) > IFNULL(tsc.cusc,0),1,0) IsEa ' +
		'from wm_simpenqu ta ' +
		'left join wm_serv tb on ta.serv = tb.serv ' +
		'left join wm_port tc on ta.depaPort = tc.port ' +
		'left join wm_port td on ta.destPort = td.port ' +
		'left join v_user tv on ta.enquer = tv.user '+
		'left join wm_cususerchat tch ON ta.enquer = tch.user AND tch.groupEnble=1 AND tch.linkuser = ? ' +
		'left join wm_EvalClassStat tev ON ta.enquer = tev.user AND ta.serv = tev.serv AND ta.depaPort = tev.depaPort AND ta.destPort = tev.destPort ' +
		'left join (select user, sum(receorders) allreceorders, sum(dealorders) alldealorders from wm_EvalClassStat group by user) tevz ON ta.enquer = tevz.user '+
		'left join (select user, count(1) cusc from wm_cususerchat where DATEDIFF(NOW(),createtime) = 0 group by user) tsc ON tsc.user = ta.enquer '+
		'left join wm_SysRemark tm ON tm.code = \'CUS\' ' +
		'where ta.serv = ? AND (tev.enqucount>0 OR tev.dealorders>0) '+
		'AND (ta.depaPort = ? OR ta.depaPort in (select port from wm_port where line =?) ) ' +
		'AND (ta.destPort = ? OR ta.destPort in (select port from wm_port where line =?) ) ' +
		'union all ' +
		'select ta.enquer user, IFNULL(tch.cususerchat,0) cususerchat, tv.name contName, tv.compAlia, ta.carrLabe, ' +
		'ta.enquTime, ta.serv, tb.servName, ta.depaPort, tc.portName depaPortName, ta.destPort, td.portName destPortName, '+
		'IF(ta.IsEv=1,1,0) IsEv, tev.enqucount, tev.receorders, tev.dealorders, tevz.allreceorders, tevz.alldealorders, '+
		'CONCAT(tb.servName, \'-\', tc.portName, \'-\', td.portName ) content, ' +
		'IF(substring(tm.Content,1,1) > IFNULL(tsc.cusc,0),1,0) IsEa ' +
		'from wm_oneByone ta ' +
		'left join wm_serv tb on ta.serv = tb.serv ' +
		'left join wm_port tc on ta.depaPort = tc.port ' +
		'left join wm_port td on ta.destPort = td.port ' +
		'left join v_user tv on ta.enquer = tv.user '+
		'left join wm_cususerchat tch ON ta.enquer = tch.user AND tch.groupEnble=1 AND tch.linkuser = ? ' +
		'left join wm_EvalClassStat tev ON ta.enquer = tev.user AND ta.serv = tev.serv AND ta.depaPort = tev.depaPort AND ta.destPort = tev.destPort ' +
		'left join (select user, sum(receorders) allreceorders, sum(dealorders) alldealorders from wm_EvalClassStat group by user) tevz ON ta.enquer = tevz.user '+
		'left join (select user, count(1) cusc from wm_cususerchat where DATEDIFF(NOW(),createtime) = 0 group by user) tsc ON tsc.user = ta.enquer '+
		'left join wm_SysRemark tm ON tm.code = \'CUS\' ' +
		'where ta.serv = ? AND (tev.enqucount>0 OR tev.dealorders>0) '+
		'AND (ta.depaPort = ? OR ta.depaPort in (select port from wm_port where line =?) ) ' +
		'AND (ta.destPort = ? OR ta.destPort in (select port from wm_port where line =?) ) ' +
		') M ';
		param.push(user, serv, depaPort, depaLine, destPort, destLine, user, serv, depaPort, depaLine, destPort, destLine);
	
		if (rowCount && rowCount != 0) {
			sql += 'LIMIT ?, ? ';
			if (!pageIndex) {
				pageIndex = 1;
			}
			param.push((pageIndex - 1) * rowCount);
			param.push(parseInt(rowCount));
		}
		sql += ';';
		console.log(sql);
	mysql_query(sql, param, callback);
}

module.exports.getRepls = function(repler, callback) {
	var param = [];
	var sql =
		'select ta.simprepl ID, ta.simpenqu,  tl.serv, tb.servName, tl.enquer, tl.carr,  te.carrName, ta.replTime, tv.video, tv.uservideo, ' +
		'tl.enquTime, tl.depaPort, tc.portName depaPortName, tl.destPort, td.portName destPortName, IF(tl.simprepl=ta.simprepl,1,0) IsZB, ta.replMemo ' +
		'from wm_simprepl ta ' +
		'left join wm_simpenqu tl on ta.simpenqu = tl.simpenqu ' +
		'left join v_user tv on ta.repler = tv.user ' +
		'left join wm_serv tb on tl.serv = tb.serv ' +
		'left join wm_port tc on tl.depaPort = tc.port ' +
		'left join wm_port td on tl.destPort = td.port ' +
		'left join wm_carr te on tl.carr = te.carr ' +
		'where ta.repler = ?   ' +
		'union all ' +
		'select ta.simpcabDisp ID,0 simpenqu, ta.serv, tb.servName, ta.reqUser, ta.carr, te.carrName, ta.creatTime replTime, tv.video, tv.uservideo, ' +
		'ta.BuyTime enquTime, ta.depaPort, tc.portName depaPortName, ta.destPort, td.portName destPortName, IF(ta.reqUser>0,1,0) IsZB, ta.cabremark replMemo from wm_simpcabDisp ta ' +
		'left join v_user tv on ta.resUser = tv.user ' +
		'left join wm_serv tb on ta.serv = tb.serv ' +
		'left join wm_port tc on ta.depaPort = tc.port ' +
		'left join wm_port td on ta.destPort = td.port ' +
		'left join wm_carr te on ta.carr = te.carr ' +
		'where ta.resUser = ?	' +
		'order by replTime desc limit 5';
	param.push(repler, repler);
	mysql_query(sql, param, callback);
};

module.exports.newhis = function(user, serv, servOpti, port, depaPort, depaLine, destPort, destLine, callback) {
	mysql_query('INSERT INTO wm_hisdata (user,serv, servOpti, port,depaPort, depaLine, destPort, destLine) VALUES (?,?,?,?,?,?,?,?);', 
	[user, serv, servOpti, port, depaPort, depaLine, destPort, destLine], callback);
};

module.exports.newscan = function(EType, ID, user, linkuser, callback) {
	mysql_query('INSERT INTO wm_scanlist (EType, ID, user, linkuser, createtime) VALUES (?,?,?,?,Now());', 
	[EType, ID, user, linkuser], callback);
};

//列表 Port最近使用
module.exports.getPortByuser = function(user, callback) {
	var param = [];
	var sql = 'select ta.hisdata, tb.portName, tb.chsName from wm_hisdata ta ' +
		'INNER JOIN wm_port tb on ta.port = tb.port ' +
		'WHERE ta.user=? AND ta.port>0 ' +
		'ORDER BY ta.hisdata DESC LIMIT 5; ';
	param.push(user);
	mysql_query(sql, param, callback);
};

//列表 depaPort最近使用
module.exports.getDepaPortByuser = function(user, callback) {
	var param = [];
	var sql = 'select ta.hisdata, tb.portName, tb.chsName from wm_hisdata ta ' +
		'INNER JOIN wm_port tb on ta.depaport = tb.port ' +
		'WHERE ta.user=? AND ta.depaport>0 ' +
		'ORDER BY ta.hisdata DESC LIMIT 5; ';
	param.push(user);
	mysql_query(sql, param, callback);
};

//列表 destPort最近使用
module.exports.getDestPortByuser = function(user, callback) {
	var param = [];
	var sql = 'select ta.hisdata, tb.portName, tb.chsName from wm_hisdata ta ' +
		'INNER JOIN wm_port tb on ta.destport = tb.port ' +
		'WHERE ta.user=? AND ta.destport>0 ' +
		'ORDER BY ta.hisdata DESC LIMIT 5; ';
	param.push(user);
	mysql_query(sql, param, callback);
};

module.exports.getYJByuser = function(user, callback) {
	var param = [];
	var sql = 'select MAX(ta.hisdata) hisdata, ta.serv, td.servName, ta.depaport, tb.portName depaportName, tb.chsName depachsName, '+
		'ta.destport, tc.portName destportName, tc.chsName destchsName from wm_hisdata ta ' +
		'INNER JOIN wm_port tb on ta.depaport = tb.port ' +
		'INNER JOIN wm_port tc on ta.destport = tc.port ' +
		'INNER JOIN wm_serv td on ta.serv = td.serv ' +
		'WHERE ta.user=? AND IFNULL(ta.serv,0)>0 AND IFNULL(ta.depaport,0)>0 AND IFNULL(ta.destport,0)>0 ' +
		'AND IFNULL(ta.depaLine,0)=0 AND IFNULL(ta.destLine,0)=0 '+
		'GROUP BY ta.serv, ta.depaport, ta.destport '+
		'ORDER BY MAX(ta.hisdata) DESC LIMIT 5;';
	param.push(user);
	mysql_query(sql, param, callback);	
}

module.exports.getFWByuser = function(user, callback) {
	var param = [];
	var sql = 'select MAX(ta.hisdata) hisdata, ta.serv, td.servName, ta.port, tb.portName, tb.chsName, '+
		'ta.servOpti, tc.name servOptiName from wm_hisdata ta ' +
		'INNER JOIN wm_serv td on ta.serv = td.serv ' +
		'INNER JOIN wm_servOpti tc on ta.servOpti = tc.servOpti ' +
		'INNER JOIN wm_port tb on ta.port = tb.port ' +
		'WHERE ta.user=? AND ta.serv>0 AND ta.servOpti>0 AND ta.port>0 ' +
		'GROUP BY ta.serv, ta.servOpti, ta.port '+
		'ORDER BY MAX(ta.hisdata) DESC LIMIT 5; ';
	param.push(user);
	mysql_query(sql, param, callback);	
}

module.exports.getCUSByuser = function(user, callback) {
	var param = [];
	var sql = 'select MAX(ta.hisdata) hisdata, ta.serv, td.servName, ta.depaport, ta.depaLine, tb.portName depaportName, tb.chsName depachsName, '+
		'ta.destport, ta.destLine, tc.portName destportName, tc.chsName destchsName, '+
		'ifNull(tb.portName, te.lineName) depaName, ifNull(tc.portName, tf.lineName) destName from wm_hisdata ta ' +
		'LEFT JOIN wm_port tb on ta.depaport = tb.port ' +
		'LEFT JOIN wm_port tc on ta.destport = tc.port ' +
		'LEFT JOIN wm_line te on ta.depaLine = te.line ' +
		'LEFT JOIN wm_line tf on ta.destLine = tf.line ' +
		'INNER JOIN wm_serv td on ta.serv = td.serv ' +
		'WHERE ta.user=? AND IFNULL(ta.serv,0)>0 AND (IFNULL(ta.depaport,0)>0 OR IFNULL(ta.depaLine,0)>0) ' +
		'AND (IFNULL(ta.destport,0)>0 OR IFNULL(ta.destLine,0)>0) '+
		'GROUP BY ta.serv, ta.depaport, ta.destport, ta.depaLine, ta.destLine '+
		'ORDER BY MAX(ta.hisdata) DESC LIMIT 5; ';
	param.push(user);
	mysql_query(sql, param, callback);	
}

//修改找客户次数
module.exports.existsUserCusTimes = function (user, callback) {
	mysql_query('select 1 from wm_user where user = ? AND CusTimes >0;',
	[user], callback);
};

//修改找客户次数
module.exports.editUserCusTimes = function (user, callback) {
	console.log('user='+user);
	mysql_query('update wm_user set CusTimes = CusTimes -1  where user = ? AND CusTimes >0;',
	[user], callback);
};

module.exports.getScanuser = function(callback) {
	var param = [];
	var sql = 'select ta.user,tb.userAcco,tb.wxtoken,tb.compName,tb.admiAcco,tb.name,tb.admiName, IFNULL(tb.WmbbplatUser,0) WmbbplatUser, DATE_SUB(CURDATE(), INTERVAL 1 DAY) ScanDate,ta.RCOUNT, IFNULL(tp.QRCodestr,\'\') wmbbQRCodestr, '+
		'IFNULL(tp.name,\'\') wmbbname, IFNULL(tp.email,\'\') wmbbemail, IF(IFNULL(tb.WmbbplatUser,0)=0,\'\',IFNULL(tp.mobi,\'\')) wmbbmobi, IFNULL(tp.QRCodestr,\'\') wmbbQRCodestr, '+
		'IF(IFNULL(tb.information,\'\')=\'\' OR IFNULL(tb.video,\'\')=\'\',1,0) ifcomp, IF(IFNULL(tb.labe,\'\')=\'\' OR IFNULL(tb.xqlabe,\'\')=\'\',1,0) ifuser '+
		'from (select user,COUNT(1) RCOUNT from (select DISTINCT user, linkuser from wm_scanlist where DATEDIFF(createtime,NOW()) = -1) M '+
		'GROUP BY user HAVING COUNT(1) > 0) ta '+
		'inner Join v_user tb ON ta.user = tb.user '+
		'left join wm_platUser tp ON tp.platUser = tb.WmbbplatUser '+
		'WHERE (IFNULL(tb.information,\'\')=\'\' OR IFNULL(tb.labe,\'\')=\'\' OR IFNULL(tb.xqlabe,\'\')=\'\' OR IFNULL(tb.video,\'\')=\'\');';
	console.log('sql='+sql);
	mysql_query(sql, param, callback);	
}

module.exports.getScanuserByuser = function(user, callback) {
	var param = [];
	var sql = 'select ta.user, ta.EType, CONCAT(ts.servName, '-', ifNull(tc.portName, tc1.lineName), '-', ifNull(td.portName, td1.lineName )) content, ta.RCOUNT from '+ 
			'(select user, ID, EType, COUNT(1) RCOUNT from wm_scanlist '+
			'where DATEDIFF(createtime,NOW()) = 0 AND user=? GROUP BY ID, user, EType) ta  '+
			'LEFT JOIN wm_advantage tb ON ta.ID = tb.advantage AND ta.EType=\'YJ\' '+
			'LEFT JOIN wm_serv AS ts ON tb.serv = ts.serv '+
			'LEFT JOIN wm_line AS tc1 ON tb.depaLine = tc1.line  '+
			'LEFT JOIN wm_port AS tc ON tb.depaPort = tc.`port`  '+
			'LEFT JOIN wm_line AS td1 ON tb.destLine = td1.line  '+
			'LEFT JOIN wm_port AS td ON tb.destPort = td.`port`  '+
			'UNION ALL '+
			'select ta.user, ta.EType, CONCAT(te.servName, '-', tf.name, '-', tg.portName) content, ta.RCOUNT from '+
			'(select user, ID, EType, COUNT(1) RCOUNT from wm_scanlist '+
			'where DATEDIFF(createtime,NOW()) = 0 AND user=? GROUP BY ID, user, EType) ta '+
			'LEFT JOIN wm_cont tb ON ta.ID = tb.cont AND ta.EType=\'FW\' '+
			'left join wm_serv te on tb.serv = te.serv  '+
			'left join wm_servOpti tf on tb.servOpti = tf.servOpti  '+
			'left join wm_port tg on tb.port = tg.port '+
			'UNION ALL '+
			'select ta.user, ta.EType, CONCAT(tf.name, '-', tg.portName) content, ta.RCOUNT from '+
			'(select user, ID, EType, COUNT(1) RCOUNT from wm_scanlist '+
			'where DATEDIFF(createtime,NOW()) = 0 AND user=? GROUP BY ID, user, EType) ta '+
			'LEFT JOIN v_user tb ON ta.ID = tb.user AND ta.EType=\'VIP\' '+
			'left join wm_indu tf ON tb.indu = tf.indu '+
			'left join wm_port tg on tb.port = tg.port ;';
			param.push(user,user,user);
	mysql_query(sql, param, callback);	
}

module.exports.existspromptlist = function(EType, callback) {
	var param = [];
	var sql = 'select 1 from wm_promptlist where EType = ? AND DATEDIFF(createtime,NOW()) = -1;';
	param.push(EType);
	mysql_query(sql, param, callback);	
}

module.exports.newpromptlist = function(EType, callback) {
	var param = [];
	var sql = 'INSERT INTO wm_promptlist(EType, createtime) VALUES (?,DATE_SUB(CURDATE(), INTERVAL 1 DAY));';
	param.push(EType);
	mysql_query(sql, param, callback);	
}

