'use strict';

var mysql_query = require('../mysql/mysql_query');

//总行数
module.exports.getContCount = function(lgUser, lgComp, serv, servOpti, port, creator, user, enab, callback) {
	var param = [];
	var sql =
		'SELECT COUNT(ta.cont) AS totalRows FROM wm_cont ta WHERE (ta.`user` = ? OR (ta.comp = ? AND ta.comp > 0)) ';
	param.push(lgUser, lgComp);
	if (serv && serv != '0') {
		sql += ' AND ta.serv = ? ';
		param.push(serv);
	}
	if (servOpti && servOpti != '0') {
		sql += ' AND ta.servOpti = ? ';
		param.push(servOpti);
	}
	if (port && port != '0') {
		sql += ' AND ta.port = ? ';
		param.push(port);
	}
	if (creator && creator != '0') {
		sql += ' AND ta.creator = ? ';
		param.push(creator);
	}
	if (user && user != '0') {
		sql += ' AND ta.user = ? ';
		param.push(user);
	}
	if (enab == '1') {
		sql += ' AND ta.enab = 1 ';
	} else if (enab == '0') {
		sql += ' AND ta.enab = 0 ';
	}
	sql += ';';
	mysql_query(sql, param, callback);
};

//列表
module.exports.getConts = function(rowCount, pageIndex, lgUser, lgComp, serv, servOpti, port, creator, user, enab,
	callback) {
	var param = [];
	var sql =
		'SELECT ta.cont, tb.servName, tc.`name` servOptiName, td.portName, te.`name`, te.userAcco, te.compAlia, te.mobi, ta.`user`, ' +
		'ta.creator, tf.`name` AS creatName, ta.SType, ta.enab, IF(DATEDIFF(NOW(),ta.platTime) <= 0, 1, 0) isPlat, ' +
		'IF(DATEDIFF(NOW(),ta.vipTime) <= 0, 1, 0) isVip, IF(DATEDIFF(NOW(),ta.pushTime) <= 0, 1, 0) isPush ' +
		'FROM wm_cont AS ta LEFT JOIN wm_serv AS tb ON ta.serv = tb.serv ' +
		'LEFT JOIN wm_servOpti AS tc ON ta.servOpti = tc.servOpti ' +
		'LEFT JOIN wm_port AS td ON ta.`port` = td.`port` ' +
		'LEFT JOIN v_user AS te ON ta.`user` = te.`user` ' +
		'LEFT JOIN wm_user AS tf ON ta.creator = tf.`user` ' +
		'WHERE (ta.`user` = ? OR (ta.comp = ? AND ta.comp > 0)) ';
	param.push(lgUser, lgUser, lgComp);
	if (serv && serv != '0') {
		sql += ' AND ta.serv = ? ';
		param.push(serv);
	}
	if (servOpti && servOpti != '0') {
		sql += ' AND ta.servOpti = ? ';
		param.push(servOpti);
	}
	if (port && port != '0') {
		sql += ' AND ta.port = ? ';
		param.push(port);
	}
	if (creator && creator != '0') {
		sql += ' AND ta.creator = ? ';
		param.push(creator);
	}
	if (user && user != '0') {
		sql += ' AND ta.user = ? ';
		param.push(user);
	}
	if (enab == '1') {
		sql += ' AND ta.enab = 1 ';
	} else if (enab == '0') {
		sql += ' AND ta.enab = 0 ';
	}
	sql += 'ORDER BY ta.platTime DESC, ta.vipTime DESC, ta.pushTime DESC, ta.cont DESC ';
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

//获取已用vip优势数
module.exports.getVipCont = function(user, comp, callback) {
	mysql_query('SELECT IFNULL(SUM(IF(DATEDIFF(NOW(),vipTime) <= 0,1,0)),0) vipCount, ' +
		'IFNULL(SUM(IF(DATEDIFF(NOW(),platTime) <= 0,1,0)),0) platCount, ' +
		'IFNULL(SUM(IF(DATEDIFF(NOW(),pushTime) <= 0,1,0)),0) pushCount FROM wm_cont ' +
		'WHERE creator = ? OR (comp = ? AND comp > 0);',
		[user, comp], callback);
};

//详情
module.exports.getCont = function(cont, contchat, user, callback) { //1435是GD的号
	mysql_query( 
		'SELECT ta.cont, IFNULL(tl.contchat,0) contchat, tb.servName, tc.`name` servOptiName, td.portName, te.`name`, te.userAcco, te.compAlia contusercompAlia, te.mobi, ' +
		'ta.`user` contuser, ta.creator, ta.SType, tf.`name` AS creatName, ta.enab, te.labe, ta.inLabe, ta.YsLabe, tl.`user` linkuser, ifNull(tl.groupid,0) groupid, ifNull(tl.groupname,\'\') groupname, ' +
		'IF(DATEDIFF(NOW(),ta.platTime) <= 0, 1, 0) isPlat, ta.platTime, IF(DATEDIFF(NOW(),ta.vipTime) <= 0, 1, 0) isVip, ta.vipTime, ' +
		'IF(DATEDIFF(NOW(),ta.pushTime) <= 0, 1, 0) isPush, ta.pushTime, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail,' +
		'IF(IFNULL(ty.user,0)>0,IFNULL(ty.user,0),IFNULL(tw.user,1435)) platuser, IFNULL(tg.`user`,0) curruser, IFNULL(tg.groupname,\'\') groupshowname '+
		'FROM wm_cont AS ta LEFT JOIN wm_serv AS tb ON ta.serv = tb.serv ' +
		'LEFT JOIN wm_servOpti AS tc ON ta.servOpti = tc.servOpti ' +
		'LEFT JOIN wm_port AS td ON ta.`port` = td.`port` ' +
		'LEFT JOIN v_user AS te ON ta.`user` = te.`user` ' +
		'LEFT JOIN wm_user AS tf ON ta.creator = tf.`user` ' +
		'LEFT JOIN wm_contchat AS tl ON ta.cont = tl.cont and tl.contchat=? AND tl.groupEnble=1 ' +
		'LEFT JOIN wm_groupuser AS tg ON tl.groupid = tg.groupid AND tg.`user`=? AND IFNULL(tg.groupid,0) >0 '+
		'LEFT JOIN wm_platUser tp ON te.BBplatUser = tp.platUser '+
		'LEFT JOIN wm_platUser tq ON te.WmbbplatUser = tq.platUser '+
		'LEFT JOIN wm_user tw ON tw.userAcco = tp.email '+
		'LEFT JOIN wm_user ty ON ty.userAcco = tq.email '+
		'WHERE ta.cont = ? LIMIT 1;',
		[contchat, user, cont], callback);
};

//详情chat
module.exports.getContchat = function(contchat, user, callback) {
	mysql_query(
		'SELECT ta.cont, tl.contchat, tb.servName, tc.`name` servOptiName, td.portName, te.`name`, te.userAcco, te.compAlia, te.mobi, ' +
		'ta.`user` contuser, ta.creator, tf.`name` AS creatName, ta.enab, te.labe, ta.inLabe, tl.`user` linkuser,  ' +
		'IFNULL(tvb.balance,0) vbalance, te.Payment, IFNULL(tfol.follow,0) follow, '+
		'case when ta.user=? then tl.user when tl.user=? then ta.user else 0 end otheruser, '+
		'case when ta.user=? then tm.VIPType when tl.user=? then te.VIPType else 0 end otherVIPType, '+
		'case when ta.user=? then tm.compName when tl.user=? then te.compName else \'\' end otherusercompName, '+
		'case when ta.user=? then tm.video when tl.user=? then te.video else \'\' end otheruservideo, '+
		'case when ta.user=? then tm.information when tl.user=? then te.information else \'\' end otheruserinformation, '+
		'case when ta.user=? then tm.advinfo when tl.user=? then te.advinfo else \'\' end otheruseradvinfo, '+
		'case when ta.user=? then tm.mobi when tl.user=? then IFNULL(te.mobi,\'\') else \'\' end othermobi, '+
		'case when ta.user=? then tm.balance when tl.user=? then te.balance else 0 end otherbalance, '+
		'CONCAT(tb.servName, \'-\', tc.name, \'-\', td.portName) content, ifNull(tl.groupid,0) groupid, ifNull(tl.groupname,\'\') groupname, '+
		'IFNull(tl.createtime,\'\') createtime, IFNull(tl.updatetime,\'\') updatetime, '+
		'tv.ISUser, tv.ISEV, tv.ISIM, tv.ISHUser, tv.ISHEV, tv.ISHIM, tin.Message FootMessage, '+
		'tl.IsEv, IFNULL(tev.evaluation,0) evaluation, IFNULL(tev.Edit,0) Edit, IFNULL(tev.ServicesResult,0) ServicesResult, IFNULL(tev.PriceResult,0) PriceResult, tev.Remark EvRemark ' +
		'FROM wm_contchat AS tl ' +
		'LEFT JOIN wm_cont AS ta ON ta.cont = tl.cont ' +
		'LEFT JOIN wm_serv AS tb ON ta.serv = tb.serv ' +
		'LEFT JOIN wm_servOpti AS tc ON ta.servOpti = tc.servOpti ' +
		'LEFT JOIN wm_port AS td ON ta.`port` = td.`port` ' +
		'LEFT JOIN v_user AS te ON ta.`user` = te.`user` ' +
		'LEFT JOIN v_user AS tm on tl.user = tm.user ' +
		'LEFT JOIN wm_user AS tf ON ta.creator = tf.`user` ' +
		'LEFT JOIN v_userByF AS tv ON tv.user=? '+
		'LEFT JOIN v_balance tvb on ta.user = tvb.user AND tvb.curr =1 '+
		'LEFT JOIN wm_evaluation tev ON tev.ID = tl.contchat AND tev.Etype = \'FW\'  ' +
		'LEFT JOIN wm_follow AS tfol ON tfol.followuser = ? AND (tfol.followeduser=ta.user OR tfol.followeduser=tl.user) AND tfol.groupEnble=1 ' +
		'LEFT JOIN wm_interact tin ON tin.Type = \'FWCHATFOOT\' '+
		'WHERE tl.contchat = ? LIMIT 1;',
		[user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,contchat], callback);
};

//验证存在性
module.exports.existsCont = function(serv, servOpti, port, user, callback) {
	mysql_query('SELECT 1 FROM wm_cont WHERE serv = ? AND servOpti = ? AND `port` = ? AND `user` = ?;',
		[serv, servOpti, port, user], callback);
};

//新建
module.exports.newCont = function(lgUser, lgComp, serv, servOpti, port, user, labe, inLabe, callback) {
	mysql_query('INSERT INTO wm_cont (KeyFields, creator, comp, serv, servOpti, `port`, enab, `user`, labe, inLabe) ' +
		'VALUES (UUID(), ?, ?, ?, ?, ?, 1, ?, ?, ?);', [lgUser, lgComp, serv, servOpti, port, user, labe, inLabe],
		callback);
};

//验证vip
module.exports.chkUserVipCont = function(user, callback) {
	mysql_query('SELECT IF(tb.memb > 0, 1, 0) isVip, tb.contCount ' +
		'FROM wm_user ta LEFT JOIN wm_VIP tb ON (ta.`user` = tb.`user` OR (ta.comp = tb.comp AND ta.comp > 0)) ' +
		'AND DATEDIFF(NOW(),tb.endTime) <= 0 WHERE ta.`user` = ?;',
		[user], callback);
};

//创建vip服务优势
module.exports.newVipCont = function(cont, user, comp, callback) {
	mysql_query(
		'UPDATE wm_cont ta INNER JOIN wm_VIP tb ON ta.creator = tb.`user` OR (ta.comp = tb.comp AND ta.comp > 0) ' +
		'SET ta.vipTime = tb.endTime WHERE ta.enab = 1 AND ta.cont = ? AND (ta.creator = ? OR (ta.comp = ? AND ta.comp > 0));',
		[cont, user, comp], callback);
};

//修改
module.exports.editCont = function(lgUser, lgComp, cont, enab, labe, inLabe, callback) {
	enab = enab == '1' ? 1 : 0;
	mysql_query(
		'UPDATE wm_cont SET enab = ?, labe = ?, inLabe = ? WHERE cont = ? AND (creator = ? OR (comp = ? AND comp > 0));',
		[enab, labe, inLabe, cont, lgUser, lgComp], callback);
};

//批量修改
module.exports.editConts = function(lgUser, lgComp, conts, labe, inLabe, callback) {
	mysql_query(
		'UPDATE wm_cont SET labe = ?, inLabe = ?  WHERE cont IN (?) AND (creator = ? OR (comp = ? AND comp > 0));',
		[labe, inLabe, JSON.parse(conts), lgUser, lgComp], callback);
};

//批量修改状态
module.exports.editContStats = function(lgUser, lgComp, conts, enab, callback) {
	enab = enab == '1' ? 1 : 0;
	mysql_query('UPDATE wm_cont SET enab = ? WHERE cont IN (?) AND (creator = ? OR (comp = ? AND comp > 0));',
		[enab, JSON.parse(conts), lgUser, lgComp], callback);
};

//删除
module.exports.delcont = function(cont, callback) {
	console.log('cont=' + cont);
	mysql_query('DELETE FROM wm_cont WHERE cont = ?;', [cont], callback);
};

//删除
module.exports.delPlatProv = function(cont, callback) {
	var sql = 'delete ta from wm_platProv ta ' +
		'INNER JOIN wm_cont tb on ta.user = tb.user AND ta.serv = tb.serv ' +
		'AND IFNULL(ta.servOpti,0) = IFNULL(tb.servOpti,0) AND IFNULL(ta.port,0) = IFNULL(tb.port,0) ' +
		'AND tb.cont = ?; ';
	mysql_query(sql, [cont], callback);
};

//验证存在性
module.exports.existscontchat = function(cont, user, callback) {
	mysql_query('SELECT 1 FROM wm_contchat WHERE cont=? AND user=? AND IsEv = -1;', [cont, user], callback);
};

//新建
module.exports.newcontchat = function(cont, user, groupid, groupname, callback) {
	mysql_query('INSERT INTO wm_contchat (cont,user,groupid, groupname,createtime,updatetime,groupEnble) VALUES (?,?,?,?,Now(),Now(),1);', 
	[cont, user, groupid, groupname],
	callback);
};

//更新时间
module.exports.chgupdateTime = function(contchat, lastuser, callback) {
	mysql_query('update wm_contchat set updateTime = Now(), lastuser=? where contchat=?;',
		[lastuser, contchat], callback);
}