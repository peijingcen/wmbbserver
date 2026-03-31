'use strict';

var mysql_query = require('../mysql/mysql_query');

//总行数
module.exports.getmarketCount = function(Noself, user, Type, Typestr, theme, callback) {
	var param = [];
	var TypeList='';
	console.log('Typestr='+Typestr);
	
	if (Typestr && Typestr != '') {
		for (var i = 0; i < JSON.parse(Typestr).length; i++) {
			if (i == 0) {
				TypeList = TypeList + '\'' + JSON.parse(Typestr)[i].Type + '\'';
			} else {
				TypeList = TypeList + ',' + '\''+ JSON.parse(Typestr)[i].Type + '\'';
			}
		}
		console.log('TypeList='+TypeList);
	}
	var sql = 'SELECT COUNT(market) AS totalRows FROM wm_market where (stat = 10 OR IF(resUser=?,1,0) = 1) ';
	param.push(user);
	if (Noself && Noself ==1) {
		sql += ' AND IF(resUser=?,0,1) = 1 ';
		param.push(user);
	}
	if (Type && Type != '') {
		sql += ' AND Type = ? ';
		param.push(Type);
	}
	if (Typestr && Typestr != ''&& TypeList!='') {
		sql += 'AND (Type in (' + TypeList + ') ) ';
	}
	if (theme && theme != '') {
		theme = '%' + theme + '%';
		sql += ' AND theme like ? ';
		param.push(theme);
	}
	sql += ';';
	mysql_query(sql, param, callback);
};

//列表
module.exports.getmarkets = function(rowCount, pageIndex, Noself, user, Type, Typestr, theme, callback) {
	var param = [];
	var TypeList='';
	if (Typestr && Typestr != '') {
		for (var i = 0; i < JSON.parse(Typestr).length; i++) {
			if (i == 0) {
				TypeList = TypeList + '\'' + JSON.parse(Typestr)[i].Type+ '\'';
			} else {
				TypeList = TypeList + ',' + '\'' + JSON.parse(Typestr)[i].Type+ '\'';
			}
		}
	}
	var sql = 'SELECT ta.market, ta.theme, ta.Type, ta.describe, ta.resUser, ta.creatTime,'+
	'tb.userAcco resUserAcco, tb.name resUserName, tb.CompAlia resCompAlia, '+
	'tb.qq resQQ, tb.mobi resmobi, tb.VIPType, tb.balance, tb.Payment, '+
	'ta.stat, IF(ta.resUser=?,1,0) self, IFNULL(ta.groupCount,0) groupCount, ta.portstr, ta.industr '+
	'FROM wm_market ta '+
	'LEFT JOIN v_user tb on ta.resUser = tb.user '+	
	'LEFT JOIN wm_platUser tp ON tb.BBplatUser = tp.platUser '+
	'where  (ta.stat = 10 OR IF(ta.resUser=?,1,0) = 1) '; 
	param.push(user,user);
	if (Noself && Noself ==1) {
		sql += ' AND IF(ta.resUser=?,0,1) = 1 ';
		param.push(user);
	}
	if (Type && Type != '') {
		sql += ' AND ta.Type = ? ';
		param.push(Type);
	}
	if (Typestr && Typestr != ''&& TypeList!='') {
		sql += 'AND (ta.Type in (' + TypeList + ') ) ';
	}
	if (theme && theme != '') {
		theme = '%' + theme + '%';
		sql += ' AND ta.theme like ? ';
		param.push(theme);
	}
	sql += 'ORDER BY IFNULL(ta.SetTop,0) DESC, ta.market DESC ';
	if (rowCount && rowCount != 0) {
		sql += 'limit ?, ? ';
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
module.exports.getmarketDetail = function(market, user, callback) { 
	mysql_query('SELECT ta.market, ta.KeyFields, IFNULL(tg.marketchat,0) marketchat, ta.theme, ta.Type, ta.`describe`, ta.resUser, ta.stat, ta.creatTime, tb.comp rescomp,  '+
	'tb.userAcco resUserAcco, tb.name resUserName, tb.wshowname reswshowname, tb.wxtoken reswxtoken, '+
	'tb.CompAlia resCompAlia, tb.compName rescompName, IFNULL(tb.logostr,\'\') reslogostr, tb.VIPType, tb.balance, '+
	'tb.qq resQQ, tb.mobi resmobi, ta.portstr, ta.industr, IFNULL(tf.follow,0) follow, IFNULL(tgg.`user`,0) curruser, '+
	'IFNULL(ta.groupid,0) groupid, IFNULL(ta.groupname,\'\') groupname, IFNULL(tgg.groupname,\'\') groupshowname, '+
	'tp.platUser, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, IFNULL(ta.groupCount,0) groupCount '+
	'FROM wm_market ta '+
	'LEFT JOIN wm_marketchat tg ON ta.market = tg.market AND (tg.user=? or ta.resUser=? ) AND tg.groupEnble=1 ' +
	'LEFT JOIN v_user tb on ta.resUser = tb.user '+
	'LEFT JOIN wm_platUser tp ON tb.BBplatUser = tp.platUser '+
	'LEFT JOIN wm_follow tf on ta.resUser = tf.followeduser AND tf.followuser = ? AND tf.groupEnble=1 '+
	'LEFT JOIN wm_groupuser tgg ON ta.groupid = tgg.groupid AND tgg.`user`=? AND IFNULL(tgg.groupid,0)>0 '+
	'WHERE ta.market= ? LIMIT 1;', [user, user, user, user, market], callback);
};

//分享
module.exports.getmarketDetailByKeyFields = function(KeyFields, user, callback) {  
	mysql_query('SELECT ta.market, ta.KeyFields, IFNULL(tg.marketchat,0) marketchat, ta.theme, ta.Type, ta.`describe`, ta.resUser, ta.stat, ta.creatTime, tb.comp rescomp,  '+
	'tb.userAcco resUserAcco, tb.name resUserName, tb.wshowname reswshowname, tb.wxtoken reswxtoken, '+
	'tb.CompAlia resCompAlia, tb.compName rescompName, IFNULL(tb.logostr,\'\') reslogostr, tb.VIPType, tb.balance, '+
	'tb.qq resQQ, tb.mobi resmobi, ta.portstr, ta.industr, IFNULL(tf.follow,0) follow, IFNULL(tgg.`user`,0) curruser, '+
	'IFNULL(ta.groupid,0) groupid, IFNULL(ta.groupname,\'\') groupname, IFNULL(tgg.groupname,\'\') groupshowname, IFNULL(ta.groupCount,0) groupCount, '+
	'tp.platUser, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, IFNULL(tvb.balance,0) vbalance, IFNULL(tb.Payment,\'\') Payment '+
	'FROM wm_market ta '+
	'LEFT JOIN wm_marketchat tg ON ta.market = tg.market AND (tg.user=? or ta.resUser=? ) AND tg.groupEnble=1 ' +
	'LEFT JOIN v_user tb on ta.resUser = tb.user '+
	'LEFT JOIN wm_platUser tp ON tb.BBplatUser = tp.platUser '+
	'LEFT JOIN wm_follow tf on ta.resUser = tf.followeduser AND tf.followuser = ? AND tf.groupEnble=1 '+
	'LEFT JOIN wm_groupuser tgg ON ta.groupid = tgg.groupid AND tgg.`user`=? AND IFNULL(tgg.groupid,0)>0 '+
	'LEFT JOIN v_balance tvb on ta.resUser = tvb.user AND tvb.curr =1 '+
	'WHERE ta.KeyFields= ? LIMIT 1;', [user, user, user, user,KeyFields], callback);
};

//明细数量
module.exports.getmarketitemCount = function(market, callback) {
	mysql_query('SELECT COUNT(market) AS totalRows FROM wm_marketitem WHERE market= ?;', [market], callback);
};

//明细详情
module.exports.getmarketitem = function(pageIndex, market, callback) {
	console.log('pageIndex='+pageIndex);
	console.log('market='+market);
	var param = [];
	var sql = 'SELECT marketitem,picstr, \'\' fileName FROM wm_marketitem WHERE market= ? ';
	sql += 'limit ?, 1 ';
	if (!pageIndex) {
		pageIndex = 1;
	}
	param.push(market);
	param.push(pageIndex - 1);
	sql += ';';	
	mysql_query(sql, param, callback);
};

//新建
module.exports.newmarket = function(theme, Type, resUser, describe, callback) {
	mysql_query('INSERT INTO wm_market (KeyFields, theme, Type, resUser, `describe`, stat, creatTime) VALUES (UUID(),?,?,?,?,10,Now());', [theme, Type, resUser, describe], callback);
};

//新建
module.exports.newmarketitem = function(market,picstr, callback) {
	mysql_query('INSERT INTO wm_marketitem (market,picstr) VALUES (?,?);', [market,picstr], callback);
};

//新建
module.exports.delmarketitem = function(marketitem, callback) {
	mysql_query('DELETE FROM wm_marketitem WHERE marketitem = ?;', [marketitem], callback);
};

//修改
module.exports.editmarket = function(market, theme, resUser, portstr, industr, describe, callback) {
	mysql_query('UPDATE wm_market SET theme=?, resUser=?, portstr=?, industr=?,`describe`=? WHERE market=?;',
	[theme,resUser,portstr, industr, describe,market], callback);
};

//发布
module.exports.chgstat = function(market, stat, callback) {
	console.log('market='+market);
	console.log('stat='+stat);
	mysql_query('UPDATE wm_market SET stat = ? WHERE market = ? AND stat <> ?;',
	[stat, market, stat], callback);
};

//可发送user
module.exports.sendusers = function( portstr, industr, callback) {
	var portid = '';
	var induid = '';
	console.log('portstr='+portstr);
	console.log('industr='+industr);
	var sql = 'SELECT `user`, wxtoken, IFNULL(wshowname,\'\') wshowname FROM v_user WHERE wxtoken is not null AND IFNULL(IsSopt,0) =1 ';
	if (portstr!=''&&portstr!='[]') {
		for (var i=0;i<JSON.parse(portstr).length;i++)
		{
			if (i==0) {
				portid = JSON.parse(portstr)[i].port+'';
			} else {
				portid += ','+JSON.parse(portstr)[i].port;
			}
		}
		sql += 'AND `port` in ('+portid+') ' ;  
	}
	if (industr!=''&&industr!='[]') {
		for (var i=0;i<JSON.parse(industr).length;i++)
		{
			if (i==0) {
				induid = JSON.parse(industr)[i].indu+'';
			} else {
				induid += ','+JSON.parse(industr)[i].indu;
			}
		}
		sql += 'AND `indu` in ('+induid+') ' ;  
	}
	sql += ';';
	console.log('sql='+sql);
	mysql_query(sql,[],callback );
} 

//详情chat
module.exports.getmarketchat = function(marketchat, user, callback) {
	var param= [];
	var sql ='SELECT ta.marketchat, ta.market, tb.KeyFields, tb.theme, tb.Type, tb.`describe`, IFNULL(tfol.follow,0) follow, ' +
	'ta.user linkuser, ti.userAcco linkuserAcco, ti.name linkName, ti.compAlia linkcompAlia, ta.updatetime, tin.Message FootMessage, '+
	'IFNULL(ta.groupid,0) groupid, IFNULL(ta.groupEnble,0) groupEnble, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, ' +
	'case when ta.user=? then tb.resUser when tb.resUser=? then ta.user else 0 end otheruser '+
	'FROM wm_marketchat ta '+
	'LEFT JOIN wm_market tb ON ta.market = tb.market '+
	'LEFT JOIN v_user tc on tb.resUser = tc.user '+
	'LEFT JOIN v_user ti ON ti.`user` = ta.user '+
	'LEFT JOIN wm_platUser tp ON tc.BBplatUser = tp.platUser '+
	'LEFT JOIN wm_interact tin ON tin.Type = \'JSCHATFOOT\' '+
	'LEFT JOIN wm_follow AS tfol ON tfol.followuser = ? AND (tfol.followeduser=tb.resUser OR tfol.followeduser=ta.user) AND tfol.groupEnble=1 ' +
	'WHERE ta.marketchat=?;';
	param.push(user,user,user,marketchat);
	mysql_query(sql,param, callback);
};

//更新时间
module.exports.chgupdateTime = function(marketchat, lastuser, callback) {
	console.log('marketchat='+marketchat);
	console.log('lastuser='+lastuser);
	mysql_query('update wm_marketchat set updateTime = Now(), lastuser=? where marketchat=?;',
	[lastuser,marketchat], callback);
}

//验证存在性
module.exports.existsfollow = function(followuser, user, callback) {
	mysql_query('SELECT 1 FROM wm_follow WHERE followuser = ? AND user = ?;', [followuser, user], callback);
};

//新建
module.exports.newfollow = function(followuser, user, callback) {
	mysql_query('INSERT INTO wm_follow (followuser, user) VALUES (?, ?);', [followuser, user], callback);
};

//新建
module.exports.delfollow = function(followuser, user, callback) {
	mysql_query('DELETE FROM wm_follow WHERE followuser=? AND user=?;', [followuser, user], callback);
};

//新建
module.exports.newmarketchat = function(market,user,groupid,groupname,callback) {
	mysql_query('INSERT INTO wm_marketchat (market,user,groupid, groupname,groupEnble,createtime,updatetime) VALUES (?,?,?,?,1,Now(),Now());', [market,user,groupid,groupname], callback);
};

//推送人员
module.exports.getfollowusers = function(followuser, callback) {
	console.log('followuser='+followuser);
	var param= [];
	var sql = 'SELECT ta.followeduser user,tb.wxtoken FROM wm_follow ta '+
	'LEFT JOIN wm_user tb ON ta.followeduser = tb.user '+
	'WHERE ta.followuser=?;';
	param.push(followuser);
	mysql_query(sql, param, callback);
};

module.exports.getmarketDetailByuser = function(market, marketchat, user, callback) {
	console.log('market='+market);
	console.log('user='+user); 
	mysql_query('SELECT ta.market, IFNULL(tg.marketchat,0) marketchat, tg.groupEnble, ta.theme, ta.`describe`, ta.resUser, tg.user reqUser, ta.stat, ta.creatTime,  '+
	'tb.userAcco resUserAcco, tc.userAcco reqUserAcco, tb.name resUserName, tc.name reqUserName, tb.wxtoken reswxtoken, tc.wxtoken reqwxtoken, IFNULL(tgg.`user`,0) curruser, '+
	'tb.comp rescomp, tc.comp reqcomp, tb.CompAlia resCompAlia, IFNULL(tc.CompAlia,\'\') reqCompAlia, tb.compName rescompName, IFNULL(tc.compName,\'\') reqcompName, '+
	'IFNULL(tg.groupid,0) groupid, IFNULL(tg.groupname,\'\') groupname, IFNULL(tgg.groupname,\'\') groupshowname, IFNULL(tw.user,1435) platuser '+
	'FROM wm_market ta '+
	'LEFT JOIN wm_marketchat tg ON ta.market = tg.market AND tg.marketchat=? AND tg.groupEnble=1 ' +
	'LEFT JOIN wm_groupuser tgg ON tg.groupid = tgg.groupid AND tgg.`user`=? AND IFNULL(tgg.groupid,0)>0 '+
	'LEFT JOIN v_user tb on ta.resUser = tb.user '+
	'LEFT JOIN v_user tc on tg.user = tc.user '+
	'LEFT JOIN wm_platUser tp ON tb.WmbbplatUser = tp.platUser '+ 
	'LEFT JOIN wm_user tw ON tw.userAcco = tp.email '+
	'WHERE ta.market= ? LIMIT 1;', [marketchat, user, market], callback);  //1435 是GD的账号
};

module.exports.updatemarketgroup = function(market, groupid, groupname, callback) {
	mysql_query('UPDATE wm_market SET groupid=?, groupname=?, groupEnble=1, groupCount=0 WHERE market = ?;', [groupid, groupname, market], callback);
};

