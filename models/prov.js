'use strict';

var mysql_query = require('../mysql/mysql_query');

//总行数
module.exports.getProvCount = function(userName, owneruserAcco, userAcco, mobi, useProv, serv, servOpti, depaport,
	destport, callback) {
	var param = [];
	var sql = 'SELECT COUNT(ta.prov) AS totalRows FROM wm_prov AS ta ' +
		'LEFT JOIN wm_user AS tb ON ta.cont = tb.`user` ' +
		'LEFT JOIN wm_user AS tl ON ta.`user` = tl.`user` ';
	if (useProv) {
		sql +=
			'INNER JOIN (SELECT `user`, comp FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) LIMIT 1) AS tc ' +
			'ON (ta.comp = tc.comp AND tc.comp > 0) OR ta.`user` = tc.`user` WHERE 1 = 1 ';
	} else {
		sql += 'INNER JOIN (SELECT ta.`user`, ta.comp FROM wm_user AS ta ' +
			'LEFT JOIN wm_comp AS tb ON ta.comp = tb.comp WHERE (ta.userAcco = ? OR (ta.mobi = ? AND ta.mobiBind = 1)) LIMIT 1) AS tc ' +
			'ON ta.comp = tc.comp OR ta.`user` = tc.`user` WHERE 1 = 1 ';
	}
	param.push(userName, userName);
	if (owneruserAcco && owneruserAcco != '') {
		sql += 'AND tl.userAcco = ? ';
		param.push(owneruserAcco);
	}
	if (userAcco && userAcco != '0') {
		sql += 'AND tb.userAcco = ? ';
		param.push(userAcco);
	}
	if (mobi && mobi != '0') {
		sql += 'AND tb.mobi = ? ';
		param.push(mobi);
	}
	if (serv && serv != '0') {
		sql += 'AND ta.serv = ? ';
		param.push(serv);
	}
	if (servOpti && servOpti != '0') {
		sql += 'AND ta.servOpti = ? ';
		param.push(servOpti);
	}
	if (depaport && depaport != '0') {
		sql += 'AND (ta.depaport = ? OR ta.depaline in (select line from wm_port where port = ?)) ';
		param.push(depaport, depaport);
	}
	if (destport && destport != '0') {
		sql += 'AND (ta.destport = ? OR ta.destline in (select line from wm_port where port = ?)) ';
		param.push(destport, destport);
	}
	mysql_query(sql, param, callback);
};

//列表
module.exports.getProvs = function(rowCount, pageIndex, userName, owneruserAcco, userAcco, mobi, useProv, serv,
	servOpti, depaport, destport, callback) {
	var param = [];
	var sql = 'SELECT ta.prov, ta.serv, tc.servName, ta.servOpti, td.`name` AS servOptiName, tb.comp, ' +
		'IFNULL(tb1.compAlia, tb.compAlia) compAliaName, tl.name ownname, tb.userAcco, ta.cont, tb.`name`, tb.mobi, ta.labe, ta.enab, ' +
		'ta.depaport, te.portName depaportName, ta.destport, teb.portName destportName, ' +
		'ta.depaline, tf.lineName depalineName, ta.destline, tfb.lineName destlineName, ' +
		'ifNull(te.portName, tf.lineName) depaName, ifNull(teb.portName, tfb.lineName) destName, ' +
		'ta.carrLabe, tg.name AS induName, tk.checked userVip ' +
		'FROM wm_prov AS ta ' +
		'LEFT JOIN wm_user AS tb ON ta.cont = tb.`user` ' +
		'LEFT JOIN wm_user AS tl ON ta.`user` = tl.`user` ' +
		'LEFT JOIN wm_comp AS tb1 ON tb.comp = tb1.comp ' +
		'LEFT JOIN wm_serv AS tc ON ta.serv = tc.serv ' +
		'LEFT JOIN wm_servOpti AS td ON ta.servOpti = td.servOpti ' +
		'LEFT JOIN wm_port AS te ON ta.depaport = te.`port` ' +
		'LEFT JOIN wm_port AS teb ON ta.destport = teb.`port` ' +
		'LEFT JOIN wm_line AS tf ON ta.depaline = tf.`line` ' +
		'LEFT JOIN wm_line AS tfb ON ta.destline = tfb.`line` ' +
		'LEFT JOIN wm_indu AS tg ON tb.indu = tg.indu ' +
		'LEFT JOIN wm_VIP AS tk ON ((ta.comp = tk.comp AND ta.comp > 0) OR ta.`user` = tk.`user`) ' +
		'AND DATEDIFF(NOW(),tk.startTime) >= 0 AND DATEDIFF(NOW(),tk.endTime) <= 0 AND tk.checked = 1 ' +
		'AND tk.memb IN (select max(memb) memb  from wm_VIP where checked = 1 GROUP BY comp ) ';
	if (useProv) {
		sql +=
			'INNER JOIN (SELECT `user`, comp FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) LIMIT 1) AS tf ' +
			'ON (ta.comp = tf.comp AND tf.comp > 0) OR ta.`user` = tf.`user` WHERE 1 = 1 ';
	} else {
		sql += 'INNER JOIN (SELECT ta.`user`, ta.comp FROM wm_user AS ta ' +
			'LEFT JOIN wm_comp AS tb ON ta.comp = tb.comp WHERE (ta.userAcco = ? OR (ta.mobi = ? AND ta.mobiBind = 1)) LIMIT 1) AS tf ' +
			'ON ta.comp = tf.comp OR ta.`user` = tf.`user` WHERE 1 = 1 ';
	}
	param.push(userName, userName);
	if (owneruserAcco && owneruserAcco != '') {
		sql += 'AND tl.userAcco = ? ';
		param.push(owneruserAcco);
	}
	if (userAcco && userAcco != '0') {
		sql += 'AND tb.userAcco = ? ';
		param.push(userAcco);
	}
	if (mobi && mobi != '0') {
		sql += 'AND tb.mobi = ? ';
		param.push(mobi);
	}
	if (serv && serv != '0') {
		sql += 'AND ta.serv = ? ';
		param.push(serv);
	}
	if (servOpti && servOpti != '0') {
		sql += 'AND ta.servOpti = ? ';
		param.push(servOpti);
	}
	if (depaport && depaport != '0') {
		sql += 'AND (ta.depaport = ? OR ta.depaline in (select line from wm_port where port = ?)) ';
		param.push(depaport, depaport);
	}
	if (destport && destport != '0') {
		sql +=
			'AND (ta.destport = ? OR ta.destline in (select line from wm_port where port = ?) OR ta.destLine in (select airline from wm_port where `port` = ?) ) ';
		param.push(destport, destport, destport);
	}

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

//最近列表
module.exports.getLateProvs = function(user, callback) {
	mysql_query(
		'SELECT tb.`user`,tb.comp, tb.`name`, tb.userAcco, tb.compAlia, tb.mobi, tk.checked userVip, tk.VIPType FROM wm_cabDisp ta ' +
		'INNER JOIN v_user tb ON ta.reqUser = tb.`user` ' +
		'LEFT JOIN wm_VIP tk on (tb.user = tk.user OR (tb.comp > 0 AND tb.comp = tk.comp)) AND tk.checked = 1 ' +
		'AND tk.memb IN (select max(memb) memb  from wm_VIP where checked = 1 GROUP BY comp ) ' +
		'AND DATEDIFF(NOW(),tk.startTime) >=0 and DATEDIFF(NOW(),tk.endTime) <=0 ' +
		'AND DATEDIFF(NOW(),tk.endTime) <= 0 ' +
		'WHERE ta.resUser = ? GROUP BY ta.reqUser ORDER BY ta.cabDisp DESC LIMIT 10 ;',
		[user], callback);
};

module.exports.getProvsRecipientsCount = function(userName, user, serv, depaPort, destPort, carrsList, callback) {
	console.log('serv=' + serv);
	console.log('user=' + user);
	console.log('depaPort=' + depaPort);
	console.log('destPort=' + destPort);
	//console.log('carrsList='+carrsList);
	var param = [];
	var sql = '';
	var carrids = '';
	var carrNames = '';
	// if (carrsList != '') {
	// 	for (var i = 0; i < JSON.parse(carrsList).length; i++) {
	// 		if (i == 0) {
	// 			carrids = carrids + JSON.parse(carrsList)[i].carr;
	// 		} else {
	// 			carrids = carrids + ',' + JSON.parse(carrsList)[i].carr;
	// 		}
	// 	}
	// }

	sql = 'SELECT  COUNT(1) AS totalRows FROM ( ';
	sql += 'SELECT DISTINCT tb.user ' +
		'FROM wm_platProvYJ AS ta INNER JOIN v_user AS tb ON ta.`user` = tb.`user` AND tb.`user` <> ? AND IFNULL(tb.leav,0) = 0 ' +
		'LEFT JOIN wm_comp AS tc ON tb.comp = tc.comp  ' +
		'LEFT JOIN wm_serv AS tf ON ta.serv = tf.serv  ' +
		'LEFT JOIN wm_carr AS ti ON ta.carr = ti.carr ' +
		'WHERE ? in (select `user` from v_platProvsYJuser) AND ta.Enable =1 ';
	param.push(user, user);
	if (depaPort && depaPort != '0') {
		sql += 'AND (ta.depaPort=? OR ta.depaLine in (select line from wm_port where `port` = ?) ) ';
		param.push(depaPort, depaPort);
	}
	if (destPort && destPort != '0') {
		sql +=
			'AND (ta.destPort=? OR ta.destLine in (select line from wm_port where `port` = ?) OR ta.destLine in (select airline from wm_port where `port` = ?) OR (ta.destPort=0 AND ta.destLine=0) ) ';
		param.push(destPort, destPort, destPort);
	}
	if (serv && serv != '0') {
		sql += 'AND ta.serv = ? ';
		param.push(serv);
	}
	if (carrsList && carrids != '') {
		sql += 'AND (ta.carr in (' + carrids + ') ) ';
	}
	sql += ' UNION ';
	sql += ' SELECT  ta.prov  ' +
		'FROM wm_prov AS ta ' +
		'INNER JOIN wm_user AS tb ON ta.cont = tb.`user` AND ta.cont >0 AND IFNULL(tb.leav,0) = 0 ' +
		'LEFT JOIN v_user AS tf ON ta.comp = tf.comp AND ta.comp >0 ' +
		'LEFT JOIN wm_comp AS tb1 ON tb.comp = tb1.comp ' +
		'LEFT JOIN wm_serv AS tc ON ta.serv = tc.serv ' +
		'LEFT JOIN wm_servOpti AS td ON ta.servOpti = td.servOpti ' +
		'LEFT JOIN wm_indu AS tg ON tb.indu = tg.indu ' +
		'where tf.user = ? ';
	param.push(user);
	if (serv && serv != '0') {
		sql += 'AND ta.serv = ? ';
		param.push(serv);
	}
	if (depaPort && depaPort != '0') {
		sql += 'AND (ta.depaport = ? OR ta.depaLine in (select line from wm_port where `port` = ?)) ';
		param.push(depaPort, depaPort);
	}
	if (destPort && destPort != '0') {
		sql +=
			'AND (ta.destPort=? OR ta.destLine in (select line from wm_port where `port` = ?) OR ta.destLine in (select airline from wm_port where `port` = ?) OR (ta.destPort=0 AND ta.destLine=0) ) ';
		param.push(destPort, destPort, destPort);
	}
	// if (carrsList && carrids != '') {
	// 	sql += 'AND (ta.carr in (' + carrids + ') ) ';
	// }
	sql += ') M; ';
	console.log('sql=' + sql);
	mysql_query(sql, param, callback);
};

module.exports.getProvsRecipients = function(rowCount, pageIndex, userName, user, serv, depaPort, destPort, carrsList,
	callback) {
	var param = [];
	var sql = '';
	var carrids = '';
	var carrNames = '';
	// if (carrsList != '') {
	// 	for (var i = 0; i < JSON.parse(carrsList).length; i++) {
	// 		if (i == 0) {
	// 			carrids = carrids + JSON.parse(carrsList)[i].carr;
	// 		} else {
	// 			carrids = carrids + ',' + JSON.parse(carrsList)[i].carr;
	// 		}
	// 	}
	// }
	// IFNULL(ta.carr,0) carr, IFNULL(ti.carrName,\'\') carrName,
	//console.log('carrids='+carrids);
	sql =
		'SELECT SType, user, userAcco, `name`, wxtoken, wshowname, compAlia, headlogostr, VIPType, induName, mobi, type, level, scount, flag, IF(length(wxtoken)>0 ,1,0) Ifwx FROM ( ';
	sql +=
		'SELECT DISTINCT IFNULL(ta.SType,0) SType, tb.user, tb.userAcco, tb.`name`, tb.wxtoken, IFNULL(tb.wshowname,\'\') wshowname, tc.compAlia,  tb.headlogostr, tb.VIPType, tj.name induName, tb.mobi,case when IFNULL(ta.level,0)=0 then 100 else ta.level end level , tt.scount, 1 type , \'平台推荐\' flag ' +
		'FROM wm_platProvYJ AS ta INNER JOIN v_user AS tb ON ta.`user` = tb.`user` AND tb.user <> ? AND IFNULL(tb.leav,0) = 0 ' +
		'LEFT JOIN wm_comp AS tc ON tb.comp = tc.comp  ' +
		'LEFT JOIN wm_serv AS tf ON ta.serv = tf.serv  ' +
		'LEFT JOIN wm_carr AS ti ON ta.carr = ti.carr ' +
		'LEFT JOIN wm_indu AS tj ON tb.indu = tj.indu ' +
		'LEFT JOIN wm_evaluationStat tx ON tx.user = ta.user ' +
		'LEFT JOIN wm_simpenqucount tt ON tt.user = tb.user AND tt.serv = ? AND tt.depaPort = ? AND tt.destPort = ? ' +
		'WHERE ? in (select `user` from v_platProvsYJuser) AND ta.Enable =1 ';
	param.push(user, serv, depaPort, destPort, user);
	if (depaPort && depaPort != '0') {
		sql += 'AND (ta.depaPort=? OR ta.depaLine in (select line from wm_port where `port` = ?) ) ';
		param.push(depaPort, depaPort);
	}
	if (destPort && destPort != '0') {
		sql +=
			'AND (ta.destPort=? OR ta.destLine in (select line from wm_port where `port` = ?) OR ta.destLine in (select airline from wm_port where `port` = ?) OR (ta.destPort=0 AND ta.destLine=0) ) ';
		param.push(destPort, destPort, destPort);
	}
	if (serv && serv != '0') {
		sql += 'AND ta.serv = ? ';
		param.push(serv);
	}
	// if (carrsList && carrids != '') {
	// 	sql += 'AND (ta.carr in (' + carrids + ') ) ';
	// }
	sql += ' UNION ';
	sql +=
		' SELECT 0 SType, tb.user, tb.userAcco, tb.`name`, tb.wxtoken, IFNULL(tb.wshowname,\'\') wshowname, tb1.compAlia, tb.headlogostr, tb.VIPType, tg.name induName, tb.mobi, 100 level, tt.scount, 2 type ,\'我的专家\' flag ' +
		'FROM wm_prov AS ta ' +
		'INNER JOIN v_user AS tb ON ta.cont = tb.`user` AND ta.cont >0 AND IFNULL(tb.leav,0) = 0 ' +
		'LEFT JOIN v_user AS tf ON ta.comp = tf.comp AND ta.comp >0 ' +
		'LEFT JOIN wm_comp AS tb1 ON tb.comp = tb1.comp ' +
		'LEFT JOIN wm_serv AS tc ON ta.serv = tc.serv ' +
		'LEFT JOIN wm_servOpti AS td ON ta.servOpti = td.servOpti ' +
		'LEFT JOIN wm_indu AS tg ON tb.indu = tg.indu ' +
		'LEFT JOIN wm_carr AS ti ON ta.carr = ti.carr ' +
		'LEFT JOIN wm_evaluationStat tx ON tx.user = ta.cont ' +
		'LEFT JOIN wm_simpenqucount tt ON tt.user = tb.user AND tt.serv = ? AND tt.depaPort = ? AND tt.destPort = ? ' +
		'LEFT JOIN (select reci, AVG(DIFFMINUTE) DIFFMINUTE from ( ' +
		'SELECT tb.enqu,ta.reci,tb.enquTime,ta.replTime, TIMESTAMPDIFF(MINUTE,tb.enquTime,ta.replTime) AS DIFFMINUTE FROM wm_repl ta ' +
		'INNER JOIN wm_enqu tb on ta.enqu = tb.enqu where ta.replTime is not NULL ) N GROUP BY reci) tt on tt.reci = tb.user ' +
		'where tf.user = ? ';
	param.push(serv, depaPort, destPort, user);
	if (serv && serv != '0') {
		sql += 'AND ta.serv = ? ';
		param.push(serv);
	}
	if (depaPort && depaPort != '0') {
		sql += 'AND (ta.depaport = ? OR ta.depaLine in (select line from wm_port where `port` = ?)) ';
		param.push(depaPort, depaPort);
	}
	if (destPort && destPort != '0') {
		sql +='AND (ta.destport = ? OR ta.destLine in (select line from wm_port where `port` = ?) OR ta.destLine in (select airline from wm_port where `port` = ?) OR (ta.destPort=0 AND ta.destLine=0) ) ';
		param.push(destPort, destPort, destPort);
	}
	//  if (carrsList && carrids != '') {
	//  	sql += 'AND (ta.carr in ('+carrids+') ) ';   	
	//  }    
	sql += ') M ';
	sql += 'ORDER BY SType DESC, type DESC, VIPType ASC, level ASC, scount DESC, Ifwx DESC  ';
	if (rowCount && rowCount != '0') {
		sql += 'LIMIT ?, ? ';
		if (!pageIndex || pageIndex == '0') {
			pageIndex = 1;
		}
		param.push((pageIndex - 1) * rowCount);
		param.push(parseInt(rowCount));
	}
	sql += ';';
	//console.log('sql='+sql);
	mysql_query(sql, param, callback);
};


//详情 
module.exports.getProv = function(userName, prov, callback) {
	var sql = 'SELECT ta.prov, ta.serv, tc.servName, ta.servOpti, td.`name` servOptiName, ' +
		'ta.depaport, te.portName depaportName, tg.lineName depalineName, ifNull(te.portName, tg.lineName) depaName, ' +
		'ta.destport, teb.portName destportName, tgb.lineName destlineName, ifNull(teb.portName, tgb.lineName) destName, ' +
		'IFNULL(tb1.compAlia, tb.compAlia)  compAliaName, tb.userAcco, ta.cont, tb.`name`, tb.mobi, ta.labe, ta.enab, ta.carrLabe, ' +
		'th.name induName, tk.checked userVip ' +
		'FROM wm_prov AS ta ' +
		'LEFT JOIN wm_user AS tb ON ta.cont = tb.`user` ' +
		'LEFT JOIN wm_comp AS tb1 ON tb.comp = tb1.comp ' +
		'LEFT JOIN wm_serv AS tc ON ta.serv = tc.serv ' +
		'LEFT JOIN wm_servOpti AS td ON ta.servOpti = td.servOpti ' +
		'LEFT JOIN wm_port AS te ON ta.depaport = te.`port` ' +
		'LEFT JOIN wm_port AS teb ON ta.destport = teb.`port` ' +
		'LEFT JOIN wm_line AS tg ON ta.depaline = tg.`line` ' +
		'LEFT JOIN wm_line AS tgb ON ta.destline = tgb.`line` ' +
		'LEFT JOIN wm_indu AS th ON tb.indu = th.indu ' +
		'INNER JOIN (SELECT `user`, comp FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) LIMIT 1) AS tf ' +
		'ON (ta.comp = tf.comp AND tf.comp > 0) OR ta.`user` = tf.`user`' +
		'LEFT JOIN wm_VIP tk on (tb.user = tk.user OR (tb.comp > 0 AND tb.comp = tk.comp)) AND tk.checked = 1 AND now() >= tk.startTime ' +
		'AND timestampDiff(DAY, now(), tk.endTime) >= 0 WHERE ta.prov = ?;';
	mysql_query(sql, [userName, userName, prov], callback);
};

//详情邮件内容
module.exports.getProvMail = function(prov, callback) {
	var sql = 'SELECT tb.`name`, IFNULL(tc.compAlia,tb.compAlia) compAlia, td.userAcco, te.servName, ' +
		'IFNULL(tf.portName,\'\') depaportName, IFNULL(tg.lineName,\'\') depalineName, ' +
		'IFNULL(tfb.portName,\'\') destportName, IFNULL(tgb.lineName,\'\') destlineName, ' +
		'IFNULL(th.carrName,\'\') carrName ' +
		'FROM wm_prov ta LEFT JOIN wm_user tb ON ta.`user` = tb.`user` ' +
		'LEFT JOIN wm_comp tc ON tb.comp = tc.comp ' +
		'LEFT JOIN wm_user td ON ta.cont = td.`user` ' +
		'LEFT JOIN wm_serv te ON ta.serv = te.serv ' +
		'LEFT JOIN wm_port tf ON ta.depaport = tf.`port` ' +
		'LEFT JOIN wm_port tfb ON ta.destport = tfb.`port` ' +
		'LEFT JOIN wm_line tg ON ta.depaline = tg.`line` ' +
		'LEFT JOIN wm_line tgb ON ta.destline = tgb.`line` ' +
		'LEFT JOIN wm_carr th ON ta.`carr` = th.`carr` ' +
		'WHERE ta.prov = ?;';
	mysql_query(sql, [prov], callback);
};

//验证存在性
module.exports.existsProv = function(userName, serv, depaport, destport, depaline, destline, cont, callback) {
	mysql_query('SELECT 1 FROM wm_prov AS ta ' +
		'INNER JOIN (SELECT `user`, comp FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) LIMIT 1) AS tf ' +
		'ON (ta.comp = tf.comp AND tf.comp > 0) OR ta.`user` = tf.`user` ' +
		'WHERE ta.serv = ? AND ta.cont = ? ' +
		'AND ((ta.depaport=? AND ta.destline=? AND ta.depaport<>0 AND ta.destline<>0) OR (ta.destport=? AND ta.depaline=? AND ta.destport<>0 AND ta.depaline<>0))  ;',
		[userName, userName, serv, depaport, destport, depaline, destline, cont], callback);
};

//新建
module.exports.newProv = function(userName, serv, depaport, depaline, destport, destline, carr, cont, labe, callback) {
	mysql_query(
		'INSERT INTO wm_prov (comp, `user`, serv, depaport, depaline, destport, destline, carr, cont, labe, enab) ' +
		'SELECT comp, `user`, ?, ?, ?, ?, ?, ?, ?, ?, 1 FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) LIMIT 1;',
		[serv, depaport, depaline, destport, destline, carr, cont, labe, userName, userName], callback);
};

//修改
module.exports.editProv = function(userName, prov, labe, enab, callback) {
	enab && enab != '0' && enab != 'false' ? enab = 1 : enab = 0;
	mysql_query('UPDATE wm_prov SET labe = ?, enab = ? WHERE prov = ? ' +
		'AND (user = (SELECT `user` FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) LIMIT 1) ' +
		'OR (comp = (SELECT comp FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) AND comp > 0 LIMIT 1)));',
		[labe, enab, prov, userName, userName, userName, userName], callback);
};

//删除
module.exports.delProv = function(userName, prov, callback) {
	mysql_query('DELETE FROM wm_prov WHERE prov = ? ' +
		'AND (user = (SELECT `user` FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) LIMIT 1) ' +
		'OR (comp = (SELECT comp FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) AND comp > 0 LIMIT 1)));',
		[prov, userName, userName, userName, userName], callback);
};

//24小时内
module.exports.getPlatProvYJper24 = function(user, callback) {
	console.log('user='+user);
	var sql = 'select ta.advantage, ifNull(tl.advantagechat,0) advantagechat, ta.user advuser, tv.compName, tb.servName,  ' +
		'ifNull(tc.portName, te.lineName) depaName, ifNull(td.portName, tf.lineName) destName, ta.carrLabe, ifNull(tl.`user`,0) linkuser, '+
		'ifNull(tl.groupid,0) groupid, ifNull(tl.groupname,\'\') groupname, IFNULL(tg.`user`,0) curruser, IFNULL(tg.groupname,\'\') groupshowname, '+
		'IF(IFNULL(ty.user,0)>0,IFNULL(ty.user,0),IFNULL(tw.user,1435)) platuser, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail from wm_advantage ta ' +
		'LEFT JOIN wm_advantagechat AS tl ON ta.advantage = tl.advantage and tl.groupEnble=1 AND tl.user=? ' +
		'LEFT JOIN wm_groupuser AS tg ON tl.groupid = tg.groupid AND tg.`user`=? AND IFNULL(tg.groupid,0) >0 '+
		'LEFT JOIN v_user tv ON ta.user = tv.user ' +
		'LEFT JOIN wm_serv tb ON ta.serv = tb.serv ' +
		'LEFT JOIN wm_port tc ON ta.depaPort = tc.port ' +
		'LEFT JOIN wm_port td ON ta.destPort = td.port ' +
		'LEFT JOIN wm_line te ON ta.depaLine = te.line ' +
		'LEFT JOIN wm_line tf ON ta.destLine = tf.line ' +
		'LEFT JOIN wm_platUser tp ON tv.BBplatUser = tp.platUser '+
		'LEFT JOIN wm_platUser tq ON tv.WmbbplatUser = tq.platUser '+
		'LEFT JOIN wm_user tw ON tw.userAcco = tp.email '+
		'LEFT JOIN wm_user ty ON ty.userAcco = tq.email '+
		'where DATEDIFF(NOW(),ta.createDate)=1;';
	mysql_query(sql, [user,user], callback);
};

//24小时内
module.exports.getPlatProvper24 = function(user, callback) {
	var sql = 'select ta.cont, ifNull(tl.contchat,0) contchat, ta.user contuser, tb.servName, '+
		'td.name servOptiName, tv.compName, tc.portName, ifNull(tl.`user`,0) linkuser,'+
		'ifNull(tl.groupid,0) groupid, ifNull(tl.groupname,\'\') groupname, IFNULL(tg.`user`,0) curruser, '+
		'IFNULL(tg.groupname,\'\') groupshowname, IF(IFNULL(ty.user,0)>0,IFNULL(ty.user,0),IFNULL(tw.user,1435)) platuser, '+
		'IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail from wm_cont ta ' +
		'LEFT JOIN wm_contchat AS tl ON ta.cont = tl.cont and tl.groupEnble=1 AND tl.user=? ' +
		'LEFT JOIN wm_groupuser AS tg ON tl.groupid = tg.groupid AND tg.`user`=? AND IFNULL(tg.groupid,0)>0 '+
		'LEFT JOIN v_user tv ON ta.user = tv.user ' +
		'LEFT JOIN wm_serv tb ON ta.serv = tb.serv ' +
		'LEFT JOIN wm_servOpti td ON td.servOpti = ta.servOpti ' +
		'LEFT JOIN wm_port tc ON ta.port = tc.port ' +
		'LEFT JOIN wm_platUser tp ON tv.BBplatUser = tp.platUser '+
		'LEFT JOIN wm_platUser tq ON tv.WmbbplatUser = tq.platUser '+
		'LEFT JOIN wm_user tw ON tw.userAcco = tp.email '+
		'LEFT JOIN wm_user ty ON ty.userAcco = tq.email '+
		'where DATEDIFF(NOW(),ta.createDate)=1; ';
	mysql_query(sql, [user,user], callback);
};

//24小时内
module.exports.getNewuserper24 = function(user, callback) {
	var sql = 'select ta.user, IFNULL(tl.userchat,0) userchat, ta.compName, ta.VIPType, ta.advinfo, '+
		'ta.port, tc.portName, ta.user vipuser, ta.name vipname, IFNULL(tl.`user`,0) linkuser,'+
		'IFNULL(tl.groupid,0) groupid, IFNULL(tl.groupname,\'\') groupname, IFNULL(tg.`user`,0) curruser, '+
		'IFNULL(tg.groupname,\'\') groupshowname, IF(IFNULL(ty.user,0)>0,IFNULL(ty.user,0),IFNULL(tw.user,1435)) platuser, '+
		'IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail from v_user ta ' +
		'LEFT JOIN wm_userchat AS tl ON ta.user = tl.user and tl.groupEnble=1 AND tl.linkuser=? ' +
		'LEFT JOIN wm_groupuser AS tg ON tl.groupid = tg.groupid AND tg.`user`=? AND IFNULL(tg.groupid,0)>0 '+
		'LEFT JOIN wm_port tc ON ta.port = tc.port ' +
		'LEFT JOIN wm_platUser tp ON ta.BBplatUser = tp.platUser '+
		'LEFT JOIN wm_platUser tq ON ta.WmbbplatUser = tq.platUser '+
		'LEFT JOIN wm_user tw ON tw.userAcco = tp.email '+
		'LEFT JOIN wm_user ty ON ty.userAcco = tq.email '+
		'where DATEDIFF(NOW(),ta.regiTime)=1 AND ta.VIPType<>0;';
	mysql_query(sql, [user,user], callback);
};

//时间允许
module.exports.getEYDtime1 = function(callback) {
	mysql_query(
		'SELECT TIMESTAMPDIFF(HOUR, CONCAT(DATE_FORMAT(DATE_SUB(NOW(),INTERVAL 0 DAY),\'%Y-%m-%d\'),\' 17:00:00\'), NOW()) daytime,B.ct+C.ct+D.ct ct from wm_Sys A '+
		'LEFT JOIN (select COUNT(1) ct from wm_advantage where  DATEDIFF(NOW(),createDate)=0) B ON 1=1 '+
		'LEFT JOIN (select COUNT(1) ct from wm_cont where  DATEDIFF(NOW(),createDate)=0) C ON 1=1 '+
		'LEFT JOIN (select COUNT(1) ct from wm_user where  DATEDIFF(NOW(),regiTime)=0) D ON 1=1;', [], callback);
};

//时间允许
module.exports.getEYDtime = function(callback) {
	mysql_query(
		'SELECT TIMESTAMPDIFF(HOUR, CONCAT(DATE_FORMAT(DATE_SUB(NOW(),INTERVAL 0 DAY),\'%Y-%m-%d\'),\' 8:00:00\'), NOW()) daytime from wm_Sys A;', [], callback);
};

//时间允许
module.exports.getPtime = function(callback) {
	mysql_query(
		'SELECT platProvYJ, TIMESTAMPDIFF(HOUR, CONCAT(DATE_FORMAT(DATE_SUB(NOW(),INTERVAL 0 DAY),\'%Y-%m-%d\'),\' 17:00:00\'), NOW()) daytime ' +
		'  FROM wm_platProvYJ WHERE TIMESTAMPDIFF(HOUR, createDate, NOW() ) <=24 LIMIT 1;', [], callback);
};

//时间允许
module.exports.getDtime = function(callback) {
	mysql_query(
		'SELECT memb, TIMESTAMPDIFF(HOUR, CONCAT(DATE_FORMAT(DATE_SUB(NOW(),INTERVAL 0 DAY),\'%Y-%m-%d\'),\' 17:00:00\'), NOW()) daytime ' +
		'  FROM wm_platProv WHERE TIMESTAMPDIFF(HOUR, createDate, NOW() ) <=24 LIMIT 1;', [], callback);
};