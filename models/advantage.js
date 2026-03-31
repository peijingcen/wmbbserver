'use strict';

var mysql_query = require('../mysql/mysql_query');

//总行数
module.exports.getAdvantagesCount = function(lgUser, lgComp, serv, depaLine, depaPort, destLine, destPort, creator, user,
                                       enab, advaType, booking, freight, qing, shipSpace, callback) {
	var param = [];
	var sql = 'SELECT COUNT(ta.advantage) AS totalRows FROM wm_advantage AS ta WHERE (ta.`user` = ? OR (ta.comp = ? AND ta.comp > 0)) ';
	param.push(lgUser, lgComp);
	if (advaType == '1') {
		sql += ' AND ta.advaType = 1 ';
	}
	else if (advaType == '0'){
		sql += ' AND ta.advaType = 0 ';
	}
	if (serv && serv != '0') {
		sql += ' AND ta.serv = ? ';
		param.push(serv);
	}
	// if (carr && carr != '0') {
	// 	sql += ' AND ta.carr = ? ';
	// 	param.push(carr);
	// }
	if (depaLine && depaLine != '0') {
		sql += ' AND ta.depaLine = ? ';
		param.push(depaLine);
	}  
	if (depaPort && depaPort != '0') {
		sql += ' AND ta.depaPort = ? ';
		param.push(depaPort);
	}
	if (destLine && destLine != '0') {
		sql += ' AND ta.destLine = ? ';
		param.push(destLine);
	}   
	if (destPort && destPort != '0') {
		sql += ' AND ta.destPort = ? ';
		param.push(destPort);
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
	}
	else if (enab == '0') {
		sql += ' AND ta.enab = 0 ';
	}
	if (booking == '1') {
		sql += ' AND ta.booking = 1 ';
	}
	if (freight == '1') {
		sql += ' AND ta.freight = 1 ';
	}
	if (qing == '1') {
		sql += ' AND ta.qing = 1 ';
	}
	if (shipSpace == '1') {
		sql += ' AND ta.shipSpace = 1 ';
	}
	sql += ';';
	mysql_query(sql, param, callback);
};

//列表
module.exports.getAdvantages = function(rowCount, pageIndex, lgUser, lgComp, serv, depaLine, depaPort, destLine, destPort, creator, user,
                                   enab, advaType, booking, freight, qing, shipSpace, callback) {
	var param = [];
	var sql = 'SELECT ta.advantage, tb.servName, ta.carrLabe, ta.enab, td1.lineName depalineName, td.portName depaPortName, '+
	'te1.lineName destlineName, te.portName destPortName, ifNull(td.portName, td1.lineName) depaName, ifNull(te.portName, te1.lineName) destName, ' +
	'ta.`user`, tf.userAcco, tf.`name`, tf.compAlia, tf.mobi, ta.creator, tg.`name` creatName, ta.booking, ta.freight, ta.qing, ta.shipSpace, ' +
	'IF(DATEDIFF(NOW(),ta.platTime) <= 0,1,0) isPlat, IF(DATEDIFF(NOW(),ta.vipTime) <= 0,1,0) isVip, ' +
	'IF(DATEDIFF(NOW(),ta.pushTime) <= 0,1,0) isPush ' +
	'FROM wm_advantage AS ta ' +
	'LEFT JOIN wm_serv AS tb ON ta.serv = tb.serv ' +
	'LEFT JOIN wm_line AS td1 ON ta.depaLine = td1.line ' +
	'LEFT JOIN wm_port AS td ON ta.depaPort = td.`port` ' +
	'LEFT JOIN wm_line AS te1 ON ta.destLine = te1.line ' +
	'LEFT JOIN wm_port AS te ON ta.destPort = te.`port` ' +
	'LEFT JOIN v_user AS tf ON ta.`user` = tf.`user` ' +
	'LEFT JOIN wm_user AS tg ON ta.creator = tg.`user` ' +
	'WHERE (ta.`user` = ? ) '; //OR (ta.comp = ? AND ta.comp > 0)
	param.push(lgUser, lgUser, lgComp);
	if (advaType == '1') {
		sql += ' AND ta.advaType = 1 ';
	}
	else if (advaType == '0'){
		sql += ' AND ta.advaType = 0 ';
	}
	if (serv && serv != '0') {
		sql += ' AND ta.serv = ? ';
		param.push(serv);
	}
	// if (carr && carr != '0') {
	// 	sql += ' AND ta.carr = ? ';
	// 	param.push(carr);
	// }
	if (depaLine && depaLine != '0') {
		sql += ' AND ta.depaLine = ? ';
		param.push(depaLine);
	}    
	if (depaPort && depaPort != '0') {
		sql += ' AND ta.depaPort = ? ';
		param.push(depaPort);
	}
	if (destLine && destLine != '0') {
		sql += ' AND ta.destLine = ? ';
		param.push(destLine);
	}  
	if (destPort && destPort != '0') {
		sql += ' AND ta.destPort = ? ';
		param.push(destPort);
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
	}
	else if (enab == '0') {
		sql += ' AND ta.enab = 0 ';
	}
	if (booking == '1') {
		sql += ' AND ta.booking = 1 ';
	}
	if (freight == '1') {
		sql += ' AND ta.freight = 1 ';
	}
	if (qing == '1') {
		sql += ' AND ta.qing = 1 ';
	}
	if (shipSpace == '1') {
		sql += ' AND ta.shipSpace = 1 ';
	}
	sql += 'ORDER BY ta.platTime DESC, ta.vipTime DESC, ta.pushTime DESC, ta.advantage DESC ';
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
module.exports.getAdvantage = function(advantage, advantagechat, user, callback) {//1435 是GD账号
	console.log('advantage='+advantage);  
	console.log('user='+user);
	mysql_query('SELECT ta.advantage, ta.KeyFields, ifNull(tl.advantagechat,0) advantagechat, ta.serv, tb.servName, ta.carrLabe, ta.enab, ta.depaPort, td1.lineName depalineName, td.portName depaPortName, '+
	'ta.destPort, te1.lineName destlineName, te.portName destPortName, ifNull(td.portName, td1.lineName) depaName, ifNull(te.portName, te1.lineName) destName, ' +
	'ta.`user` advauser , tf.`name`, tf.userAcco, tf.compAlia advausercompAlia, tf.mobi, ta.creator, tg.`name` creatName, ta.booking, ta.freight, ta.qing, ta.shipSpace, ' +
	'tf.labe, ta.inLabe, IF(DATEDIFF(NOW(),ta.platTime) <= 0,1,0) isPlat, ta.platTime, tl.`user` linkuser, IFNULL(th.compAlia,\'\') linkusercompAlia, ifNull(tl.groupid,0) groupid, ifNull(tl.groupname,\'\') groupname, '+
	'IF(DATEDIFF(NOW(),ta.vipTime) <= 0,1,0) isVip, ta.vipTime, IF(DATEDIFF(NOW(),ta.pushTime) <= 0,1,0) isPush, ta.pushTime, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail,' +
	'IF(IFNULL(ty.user,0)>0,IFNULL(ty.user,0),IFNULL(tw.user,1435)) platuser, IFNULL(tgg.`user`,0) curruser, IFNULL(tgg.groupname,\'\') groupshowname '+
	'FROM wm_advantage AS ta ' +
	'LEFT JOIN wm_serv AS tb ON ta.serv = tb.serv ' +
	'LEFT JOIN wm_line AS td1 ON ta.depaLine = td1.line '+
	'LEFT JOIN wm_port AS td ON ta.depaPort = td.`port` '+
	'LEFT JOIN wm_line AS te1 ON ta.destLine = te1.line '+
	'LEFT JOIN wm_port AS te ON ta.destPort = te.`port` '+
	'LEFT JOIN v_user AS tf ON ta.`user` = tf.`user` '+
	'LEFT JOIN wm_user AS tg ON ta.creator = tg.`user` '+
	'LEFT JOIN wm_advantagechat AS tl ON ta.advantage = tl.advantage and tl.groupEnble=1 AND tl.advantagechat=? ' +
	//'LEFT JOIN wm_groupuser AS tgg ON tl.advantagechat = tgg.ID AND tgg.`user`=? AND IFNULL(tgg.EType,\'\')=\'YJ\' '+
	'LEFT JOIN wm_groupuser AS tgg ON tl.groupid = tgg.groupid AND tgg.`user`=? AND IFNULL(tgg.groupid,0) >0 '+
	'LEFT JOIN v_user AS th ON tl.`user` = th.`user` '+
	'LEFT JOIN wm_platUser tp ON tf.BBplatUser = tp.platUser '+
	'LEFT JOIN wm_platUser tq ON tf.WmbbplatUser = tq.platUser '+
	'LEFT JOIN wm_user tw ON tw.userAcco = tp.email '+
	'LEFT JOIN wm_user ty ON ty.userAcco = tq.email '+
	'WHERE ta.advantage = ? LIMIT 1;',
	[advantagechat, user, advantage], callback);
	//user要考虑两个用户user 次处需要修改
};

//详情chat
module.exports.getAdvantagechat = function(advantagechat, user, callback) {
	mysql_query('SELECT ta.advantage, tl.advantagechat, tb.servName, ta.carrLabe, ta.enab, td1.lineName depalineName, td.portName depaPortName, '+
	'te1.lineName destlineName, te.portName destPortName, ifNull(td.portName, td1.lineName) depaName, ifNull(te.portName, te1.lineName) destName, ' +
	'ta.`user` advauser , tf.`name`, tf.userAcco, tf.compAlia, tf.mobi, ta.creator, tg.`name` creatName, ta.booking, ta.freight, ta.qing, ta.shipSpace, ta.level, ' +
	'tf.labe, ta.inLabe, IF(DATEDIFF(NOW(),ta.platTime) <= 0,1,0) isPlat, ta.platTime, tl.`user` linkuser, ifNull(tl.groupid,0) groupid, ifNull(tl.groupname,\'\') groupname, '+
	'tl.IsEv, IFNULL(tev.evaluation,0) evaluation, IFNULL(tev.Edit,0) Edit, IFNULL(tev.ServicesResult,0) ServicesResult, IFNULL(tev.PriceResult,0) PriceResult, tev.Remark EvRemark, '+
	'ta.carrLabe, IFNull(tl.createtime,\'\') createtime, IFNull(tl.updatetime,\'\') updatetime, IFNULL(tfol.follow,0) follow, IFNULL(tvb.balance,0) vbalance, tf.Payment, '+
	'case when ta.user=? then tl.user when tl.user=? then ta.user else 0 end otheruser, '+
	'case when ta.user=? then tm.VIPType when tl.user=? then tf.VIPType else 0 end otherVIPType, '+
	'case when ta.user=? then tm.compName when tl.user=? then tf.compName else \'\' end otherusercompName, '+
	'case when ta.user=? then tm.video when tl.user=? then tf.video else \'\' end otheruservideo, '+
	'case when ta.user=? then tm.information when tl.user=? then tf.information else \'\' end otheruserinformation, '+
	'case when ta.user=? then tm.advinfo when tl.user=? then tf.advinfo else \'\' end otheruseradvinfo, '+
	'case when ta.user=? then tm.mobi when tl.user=? then IFNULL(tf.mobi,\'\') else \'\' end othermobi, '+
	'case when ta.user=? then tm.balance when tl.user=? then tf.balance else 0 end otherbalance, '+
	'tv.ISUser, tv.ISEV, tv.ISIM, tv.ISHUser, tv.ISHEV, tv.ISHIM, tin.Message FootMessage, '+
	'CONCAT(tb.servName, \'-\', ifNull(td.portName, td1.lineName), \'-\', ifNull(te.portName, te1.lineName) ) content ' +
	'FROM wm_advantagechat AS tl ' +
	'LEFT JOIN wm_advantage AS ta ON ta.advantage = tl.advantage ' +
	'LEFT JOIN wm_serv AS tb ON ta.serv = tb.serv ' +
	'LEFT JOIN wm_carr AS tc ON ta.carr = tc.carr ' +
	'LEFT JOIN wm_line AS td1 ON ta.depaLine = td1.line '+
	'LEFT JOIN wm_port AS td ON tl.depaPort = td.`port` '+
	'LEFT JOIN wm_line AS te1 ON ta.destLine = te1.line '+
	'LEFT JOIN wm_port AS te ON tl.destPort = te.`port` '+
	'LEFT JOIN v_user AS tf ON ta.`user` = tf.`user` '+
	'LEFT JOIN v_user AS tm on tl.user = tm.user ' +
	'LEFT JOIN wm_user AS tg ON ta.creator = tg.`user` '+
	'LEFT JOIN v_userByB AS tv ON tv.user=? '+
	'LEFT JOIN v_balance tvb on ta.user = tvb.user AND tvb.curr =1 '+
	'LEFT JOIN wm_evaluation tev ON tev.ID = tl.advantagechat AND tev.EType = \'YJ\' '+ 
	'LEFT JOIN wm_follow AS tfol ON tfol.followuser = ? AND (tfol.followeduser=ta.user OR tfol.followeduser=tl.user) AND tfol.groupEnble=1 ' +
	'LEFT JOIN wm_interact tin ON tin.Type = \'YJCHATFOOT\' '+
	'WHERE tl.advantagechat = ? LIMIT 1;',
	[user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,advantagechat], callback);
};

//新建
module.exports.newAdvantage = function(lgUser, lgComp, serv, carrLabe, depaLine, depaPort, destLine, destPort, user, labe, inLabe, booking, freight,
                                  qing, shipSpace, callback) {
	mysql_query('INSERT INTO wm_advantage (KeyFields, creator, comp, serv, carrLabe, depaLine, depaPort, destLine, destPort, enab, `user`, advaType, labe, inLabe, booking, ' +
	'freight, qing, shipSpace, level, createDate) VALUES(UUID(), ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, 0, ?, ?, ?, ?, ?, ?, 4, Now() );',
	[lgUser, lgComp, serv, carrLabe, depaLine, depaPort, destLine, destPort, user, labe, inLabe, booking, freight, qing, shipSpace], callback);
};

//修改
module.exports.editAdvantage = function(lgUser, lgComp, advantage, enab, labe, inLabe, booking, freight, qing, shipSpace, callback) {
	console.log(lgUser +' '+ lgComp+' '+ advantage+' '+ enab+' '+ labe+' '+ inLabe+' '+ booking+' '+ freight+' '+ qing+' '+ shipSpace);
	enab = enab == '1' ? 1 : 0;
	mysql_query('UPDATE wm_advantage SET enab = ?, labe = ?, inLabe = ?, booking = ?, freight = ?, qing = ?, shipSpace = ? ' +
	'WHERE advantage = ? AND (creator = ? OR ta.creator in (SELECT user from  wm_user where comp = ? ));',
	[enab, labe, inLabe, booking, freight, qing, shipSpace, advantage, lgUser, lgComp], callback);
};


//验证存在性depaLine
module.exports.existsdepaLineAdva = function(serv, carr, depaLine, destPort, user, callback) {
	mysql_query('SELECT 1 FROM wm_advantage WHERE serv = ? AND carr = ? AND depaLine = ? AND destPort = ? AND `user` = ? '+
	'AND advaType = 0;',
	[serv, carr, depaLine, destPort, user], callback);
};

//验证存在性destLine
module.exports.existsdestLineAdva = function(serv, carr, depaPort, destLine, user, callback) {
	mysql_query('SELECT 1 FROM wm_advantage WHERE serv = ? AND carr = ? AND depaPort = ? AND destLine = ? AND `user` = ? '+
	'AND advaType = 0;',
	[serv, carr, depaPort, destLine, user], callback);
};

//获取已用vip优势数
module.exports.getVipAdvantage = function(user, comp, callback) {
	mysql_query('SELECT IFNULL(SUM(IF(DATEDIFF(NOW(),vipTime) <= 0,1,0)),0) vipCount, ' +
	'IFNULL(SUM(IF(DATEDIFF(NOW(),platTime) <= 0,1,0)),0) platCount, ' +
	'IFNULL(SUM(IF(DATEDIFF(NOW(),pushTime) <= 0,1,0)),0) pushCount FROM wm_advantage ' +
	'WHERE creator = ? OR (comp = ? AND comp > 0);',
	[user, comp], callback);
};

//验证vip
module.exports.chkUserVipAdva = function(user, callback) {
	mysql_query('SELECT IF(tb.memb > 0, 1, 0) isVip, tb.advaCount ' +
	'FROM wm_user ta LEFT JOIN wm_VIP tb ON (ta.`user` = tb.`user` OR (ta.comp = tb.comp AND ta.comp > 0)) ' +
	'AND DATEDIFF(NOW(),tb.endTime) <= 0 WHERE ta.`user` = ?;',
	[user], callback);
};

//创建vip优势
module.exports.newVipAdva = function(advantage, user, comp, callback) {
	mysql_query('UPDATE wm_advantage ta ' +
	'INNER JOIN wm_user tb ON ta.creator = tb.`user`' +
	'INNER JOIN wm_VIP tc ON tc.comp = tb.comp ' +
	'AND tc.memb IN (select max(memb) memb  from wm_VIP where DATEDIFF(NOW(),startTime) >=0 and DATEDIFF(NOW(),endTime) <=0 GROUP BY comp ) ' +
	'SET ta.vipTime = tc.endTime WHERE ta.enab = 1 AND ta.advantage = ? AND (ta.creator = ? OR ta.creator in (SELECT user from  wm_user where comp = ? ));',
	[advantage, user, comp], callback);
};

//修改
module.exports.editAdvantage = function(lgUser, lgComp, advantage, enab, labe, inLabe, booking, freight, qing, shipSpace, callback) {
	console.log(lgUser+'  '+lgComp+'  '+advantage+'  '+enab+'  '+labe+'  '+inLabe+'  '+booking+'  '+freight+'  '+qing+'  '+shipSpace);
	enab = enab == '1' ? 1 : 0;
	mysql_query('UPDATE wm_advantage SET enab = ?, labe = ?, inLabe = ?, booking = ?, freight = ?, qing = ?, shipSpace = ? ' +
	'WHERE advantage = ? AND (creator = ? OR creator in (SELECT user from  wm_user where comp = ? ));',
	[enab, labe, inLabe, booking, freight, qing, shipSpace, advantage, lgUser, lgComp], callback);
};

//批量修改
module.exports.editAdvantages = function(lgUser, lgComp, advantages, labe, inLabe, booking, freight, qing, shipSpace, callback) {
	mysql_query('UPDATE wm_advantage SET labe = ?, inLabe = ?, booking = ?, freight = ?, qing = ?, shipSpace = ? ' +
	'WHERE advantage IN (?) AND (creator = ? OR (comp = ? AND comp > 0));',
	[labe, inLabe, booking, freight, qing, shipSpace, JSON.parse(advantages), lgUser, lgComp], callback);
};

//批量修改状态
module.exports.editAdvantageStats = function(lgUser, lgComp, advantages, enab, callback) {
	enab = enab == '1' ? 1 : 0;
	mysql_query('UPDATE wm_advantage SET enab = ? WHERE advantage IN (?) AND (creator = ? OR (comp = ? AND comp > 0));',
	[enab, JSON.parse(advantages), lgUser, lgComp], callback);
};

//删除
module.exports.deladvantage = function(advantage, callback) {
	console.log('advantage='+advantage);
	mysql_query('DELETE FROM wm_advantage  WHERE advantage = ?;', [advantage], callback);
};

//删除
module.exports.delPlatProvYJ = function(advantage, callback) {
	var sql = 'delete ta from wm_platProvYJ ta '+
			'INNER JOIN wm_advantage tb on ta.user = tb.user AND ta.serv = tb.serv '+
			'AND IFNULL(ta.depaLine,0) = IFNULL(tb.depaLine,0) AND IFNULL(ta.depaPort,0) = IFNULL(tb.depaPort,0) '+
			'AND IFNULL(ta.destLine,0) = IFNULL(tb.destLine,0) AND IFNULL(ta.destPort,0) = IFNULL(tb.destPort,0) '+
			'AND IFNULL(ta.carr,0) = IFNULL(tb.carr,0) AND tb.advantage = ?; ';	
	mysql_query(sql, [advantage], callback);
};

//验证存在性
module.exports.existsadvantagechat = function(advantage, user, callback) {
	mysql_query('SELECT 1 FROM wm_advantagechat WHERE advantage=? AND user=? AND IsEv = -1;', [advantage,user], callback);
};

//新建
module.exports.newadvantagechat = function(advantage,user,serv,depaPort,destPort,groupid,groupname,callback) {
	mysql_query('INSERT INTO wm_advantagechat (advantage,user,serv,depaPort,destPort,groupid,groupname,createtime,updatetime,groupEnble) VALUES (?,?,?,?,?,?,?,Now(),Now(),1);', 
	[advantage,user,serv,depaPort,destPort,groupid,groupname], callback);
};

//更新时间
module.exports.chgupdateTime = function(advantagechat, lastuser, callback) {
	mysql_query('update wm_advantagechat set updateTime = Now(), lastuser=? where advantagechat=?;',
	[lastuser,advantagechat], callback);
}

