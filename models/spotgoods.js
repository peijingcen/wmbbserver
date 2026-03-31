'use strict';

var mysql_query = require('../mysql/mysql_query');

//总行数
module.exports.getspotgoodsCount = function(callback) {
	var param = [];
	var sql = 'SELECT COUNT(spotgoods) AS totalRows FROM wm_spotgoods WHERE stat=10 AND DATEDIFF(Now(),creatTime)<=14;';
	mysql_query(sql, param, callback);
};

//列表
module.exports.getspotgoods = function(rowCount, pageIndex, user, callback) {
	var param = [];
	var sql = 'SELECT ta.spotgoods, ta.theme, ta.describe, ta.depo, ta.curr, IFNULL(ta.creatTime,\'\') creatTime, '+
	'ta.resUser, tb.VIPType, tb.userAcco resUserAcco, tc.userAcco reqUserAcco, tb.name resUserName, tb.CompAlia resCompAlia, tc.name reqUserName, '+
	'ta.stat, IF(ta.resUser=?,1,0) self, ta.expiTime, tb.Payment FROM wm_spotgoods ta '+
	'LEFT JOIN v_user tb on ta.resUser = tb.user '+
	'LEFT JOIN v_user tc on ta.reqUser = tc.user '+
	'WHERE ta.stat=10 AND DATEDIFF(Now(),ta.creatTime)<=14 ';  //TIMESTAMPDIFF(SECOND,Now(),ta.expiTime) >= 0
	param.push(user);
	sql += 'ORDER BY self DESC, ta.spotgoods DESC ';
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
module.exports.getspotgoodsDetail = function(spotgoods, user, callback) {
	console.log('spotgoods='+spotgoods); 
	console.log('user='+user);
	mysql_query('SELECT ta.spotgoods, ta.KeyFields, IFNULL(tg.spotgoodschat,0) spotgoodschat, ta.theme, ta.`describe`, ta.resUser, tg.user reqUser, ta.stat, ta.expiTime, ta.depo, ta.curr, ta.creatTime, tb.VIPType, tb.balance,  '+
	'tb.userAcco resUserAcco, tc.userAcco reqUserAcco, tb.name resUserName, tc.name reqUserName, tb.wshowname reswshowname, tc.wshowname reqwshowname, tb.wxtoken reswxtoken, tc.wxtoken reqwxtoken, '+
	'tb.comp rescomp, tc.comp reqcomp, tb.CompAlia resCompAlia, IFNULL(tc.CompAlia,\'\') reqCompAlia, tb.compName rescompName, IFNULL(tb.logostr,\'\') reslogostr, IFNULL(tc.compName,\'\') reqcompName, '+
	'ta.IsBuy, ta.IsYJ, ta.IsFW, ta.IsAu, ta.IsRe, ta.IsExh, '+
	'IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, IFNULL(tw.user,0) platuser, ta.IsEv, IFNULL(tg.groupid,0) groupid, IFNULL(tg.groupname,\'\') groupname, tb.video, tb.information, tb.advinfo '+
	'FROM wm_spotgoods ta '+
	'LEFT JOIN wm_spotgoodschat tg ON ta.spotgoods = tg.spotgoods AND (tg.user=? or ta.resUser=? ) AND tg.groupEnble=1 ' +
	'LEFT JOIN v_user tb on ta.resUser = tb.user '+
	'LEFT JOIN v_user tc on tg.user = tc.user '+
	'LEFT JOIN wm_platUser tp ON tb.BBplatUser = tp.platUser '+
	'LEFT JOIN wm_user tw ON tw.userAcco = tp.email '+
	'WHERE ta.spotgoods= ? LIMIT 1;', [user,user, spotgoods], callback);
};

//分享
module.exports.getspotgoodsDetailByKeyFields = function(KeyFields, user, callback) {
	mysql_query('SELECT ta.spotgoods, IFNULL(tg.spotgoodschat,0) spotgoodschat, ta.KeyFields, ta.theme, ta.`describe`, ta.resUser, ta.stat, ta.expiTime, ta.depo, ta.curr, tg.user reqUser, ta.creatTime, tb.VIPType, tb.balance,  '+
	'tb.userAcco resUserAcco, tb.name resUserName, tb.wshowname reswshowname, tb.wxtoken reswxtoken,  '+
	'tb.comp rescomp, tb.CompAlia resCompAlia, tb.compName rescompName, IFNULL(tb.logostr,\'\') reslogostr, '+
	'ta.IsBuy, ta.IsYJ, ta.IsFW, ta.IsAu, ta.IsRe, ta.IsExh, IFNULL(tvb.balance,0) vbalance, IFNULL(tb.Payment,\'\') Payment, '+
	'IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, IFNULL(tw.user,0) platuser, ta.IsEv, IFNULL(tg.groupid,0) groupid, IFNULL(tg.groupname,\'\') groupname '+
	'FROM wm_spotgoods ta '+
	'LEFT JOIN wm_spotgoodschat tg ON ta.spotgoods = tg.spotgoods AND (tg.user=? or ta.resUser=? ) AND tg.groupEnble=1 ' +
	'LEFT JOIN v_user tb on ta.resUser = tb.user '+
	'LEFT JOIN wm_platUser tp ON tb.BBplatUser = tp.platUser '+
	'LEFT JOIN wm_user tw ON tw.userAcco = tp.email '+
	'LEFT JOIN v_balance tvb on ta.resUser = tvb.user AND tvb.curr =1 '+
	'WHERE ta.KeyFields= ? LIMIT 1;', [user,user,KeyFields], callback);
};

module.exports.getspotgoodsDetailByuser = function(spotgoods, spotgoodschat, user, callback) {
	console.log('spotgoods='+spotgoods);
	console.log('user='+user); 
	mysql_query('SELECT ta.spotgoods, IFNULL(tg.spotgoodschat,0) spotgoodschat, tg.groupEnble, ta.theme, ta.`describe`, ta.resUser, tg.user reqUser, ta.stat, ta.expiTime, ta.depo, ta.curr, ta.creatTime,  '+
	'tb.userAcco resUserAcco, tc.userAcco reqUserAcco, tb.name resUserName, tc.name reqUserName, tb.wxtoken reswxtoken, tc.wxtoken reqwxtoken, IFNULL(tgg.`user`,0) curruser, '+
	'tb.comp rescomp, tc.comp reqcomp, tb.CompAlia resCompAlia, IFNULL(tc.CompAlia,\'\') reqCompAlia, tb.compName rescompName, IFNULL(tc.compName,\'\') reqcompName, '+
	'IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, IFNULL(tw.user,1435) platuser, ta.IsEv, IFNULL(tg.groupid,0) groupid, IFNULL(tg.groupname,\'\') groupname, IFNULL(tgg.groupname,\'\') groupshowname '+
	'FROM wm_spotgoods ta '+
	'LEFT JOIN wm_spotgoodschat tg ON ta.spotgoods = tg.spotgoods AND tg.spotgoodschat=? AND tg.groupEnble=1 ' +
	'LEFT JOIN wm_groupuser tgg ON tg.groupid = tgg.groupid AND tgg.`user`=? AND IFNULL(tgg.groupid,0)>0 '+
	'LEFT JOIN v_user tb on ta.resUser = tb.user '+
	'LEFT JOIN v_user tc on tg.user = tc.user '+
	'LEFT JOIN wm_platUser tp ON ta.platUseruserAcco = tp.userAcco '+
	'LEFT JOIN wm_user tw ON tw.userAcco = tp.email '+
	'WHERE ta.spotgoods= ? LIMIT 1;', [spotgoodschat, user, spotgoods], callback);  //1435 是GD的账号
};

//详情chat
module.exports.getspotgoodschat = function(spotgoodschat, callback) {
	mysql_query('SELECT ta.spotgoods, tg.spotgoodschat, ta.theme, ta.`describe`, ta.resUser, tg.user reqUser, ta.stat, ta.expiTime, ta.depo, ta.curr, ta.creatTime,  '+
	'tb.userAcco resUserAcco, tc.userAcco reqUserAcco, tb.name resUserName, tc.name reqUserName, tb.wxtoken reswxtoken, tc.wxtoken reqwxtoken, '+
	'tb.comp rescomp, tc.comp reqcomp, tb.CompAlia resCompAlia, tc.CompAlia  reqCompAlia, tb.compName rescompName, tc.compName reqcompName,  '+
	'IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, ta.IsEv, tin.Message FootMessage, tb.video, tb.information, tb.advinfo '+
	'FROM wm_spotgoodschat tg '+
	'LEFT JOIN wm_spotgoods ta ON ta.spotgoods = tg.spotgoods ' +
	'LEFT JOIN v_user tb on ta.resUser = tb.user '+
	'LEFT JOIN v_user tc on tg.user = tc.user '+
	'LEFT JOIN wm_platUser tp ON tb.BBplatUser = tp.platUser '+
	'LEFT JOIN wm_interact tin ON tin.Type = \'SPCHATFOOT\' '+
	'WHERE tg.spotgoodschat= ? LIMIT 1;', [spotgoodschat], callback);
};

//明细数量
module.exports.getspotgoodsitemCount = function(spotgoods, callback) {
	mysql_query('SELECT COUNT(spotgoods) AS totalRows FROM wm_spotgoodsitem WHERE spotgoods= ?;', [spotgoods], callback);
};

//明细详情
module.exports.getspotgoodsitem = function(spotgoods, callback) {
	var param = [];
	var sql = 'SELECT spotgoodsitem,picstr, \'\' fileName FROM wm_spotgoodsitem WHERE spotgoods= ? ;';
	param.push(spotgoods);
	mysql_query(sql, param, callback);
};

//新建
module.exports.newspotgoods = function(theme, describe, depo, curr, resUser, callback) {
  mysql_query('INSERT INTO wm_spotgoods (theme, `describe`, depo, curr, resUser, reqUser, stat) VALUES (?,?,?,?,?,0,10);', [theme, describe, depo, curr, resUser], callback);
};

//新建
module.exports.newspotgoodsitem = function(spotgoods,picstr, callback) {
	mysql_query('INSERT INTO wm_spotgoodsitem (spotgoods,picstr) VALUES (?,?);', [spotgoods,picstr], callback);
};

//新建
module.exports.newspotgoodschat = function(spotgoods,user,groupid,groupname,callback) {
	mysql_query('INSERT INTO wm_spotgoodschat (spotgoods,user,groupid, groupname,groupEnble,createtime,updatetime) VALUES (?,?,?,?,1,Now(),Now());', [spotgoods,user,groupid,groupname], callback);
};

//新建
module.exports.delpotgoodsitem = function(spotgoodsitem, callback) {
	mysql_query('DELETE FROM wm_spotgoodsitem WHERE spotgoodsitem = ?;', [spotgoodsitem], callback);
};

//购买
module.exports.buyspotgoods = function(spotgoods, reqUser, callback) {
	mysql_query('UPDATE wm_spotgoods SET stat = 30, reqUser = ?, BuyTime = NOW() WHERE spotgoods = ? AND reqUser = 0;', [reqUser, spotgoods], callback);
};

//邮件列表
module.exports.getSysEmailLists = function(callback) {
	var param = [];
	var sql = 'SELECT SysEmailList, Email FROM wm_SysEmailList; ';
	mysql_query(sql, param, callback);
};

//验证存在性
module.exports.existsspotgoodschat = function(spotgoods, user, callback) {
	console.log('spotgoods='+spotgoods);
	console.log('user='+user);
	mysql_query('SELECT 1 FROM wm_spotgoodschat WHERE spotgoods=? AND user=?;', [spotgoods,user], callback);
};

//更新时间
module.exports.chgupdateTime = function(spotgoodschat, lastuser, callback) {
	console.log('spotgoodschat='+spotgoodschat);
	console.log('lastuser='+lastuser);
	mysql_query('update wm_spotgoodschat set updateTime = Now(), lastuser=? where spotgoodschat=?;',
	[lastuser,spotgoodschat], callback);
}