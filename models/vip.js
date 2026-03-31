'use strict';

var mysql_query = require('../mysql/mysql_query');

//验证vip
module.exports.checkVip = function(userName, callback) {
	mysql_query('SELECT COUNT(1) totalRows FROM wm_user ta INNER JOIN wm_VIP tb ON (ta.`user` = tb.`user` OR '+
	'(ta.comp > 0 AND ta.comp = tb.comp)) AND tb.checked = 1 AND now() >= tb.startTime AND '+
	'DATEDIFF(now(), tb.endTime) <= 0 WHERE ta.userAcco = ? OR (ta.mobi = ? AND ta.mobiBind = 1);',
	[userName,userName], callback);
};

//验证vip是否正在审核
module.exports.checkAudi = function(userName, callback) {
	mysql_query('SELECT COUNT(1) totalRows FROM wm_user ta INNER JOIN wm_VIP tb ON (ta.`user` = tb.`user` OR '+
	'(ta.comp > 0 AND ta.comp = tb.comp)) AND (tb.checked = 0 OR tb.checked IS NULL) ' +
	'WHERE ta.userAcco = ? OR (ta.mobi = ? AND ta.mobiBind = 1);',
	[userName,userName], callback);
};

//添加vip
module.exports.addVip = function(user, comp, callback) {
	mysql_query('INSERT INTO wm_VIP (`user`, `comp`, creatorTime, checked) VALUES (?, ?, NOW(), 0);', [user, comp], callback);
};

//验证存在性
module.exports.existsuserchat = function(user, linkuser, callback) {
	mysql_query('SELECT 1 FROM wm_userchat WHERE user=? AND linkuser=? AND IsEv = -1;', [user,linkuser], callback);
};

//新建
module.exports.newuserchat = function(user,linkuser,groupid,groupname,callback) {
	mysql_query('INSERT INTO wm_userchat (user,linkuser,groupid,groupname,createtime,updatetime,groupEnble) VALUES (?,?,?,?,Now(),Now(),1);', [user,linkuser,groupid,groupname], callback);
};

//更新时间
module.exports.chgupdateTime = function(userchat, lastuser, callback) {
	mysql_query('update wm_userchat set updateTime = Now(), lastuser=? where userchat=?;',
	[lastuser,userchat], callback);
}

//详情chat
module.exports.getvipuserchat = function(userchat, user, callback) {
	mysql_query('SELECT ta.user, tl.userchat, tc.name induName, td.portName portName, '+
	'ta.`user` vipuser, ta.name vipname, ta.compAlia vipcompAlia, tl.linkuser, IFNULL(tfol.follow,0) follow, ' +
	'IFNULL(tvb.balance,0) vbalance, ta.Payment,'+
	'case when tl.user=? then tl.linkuser when tl.linkuser=? then ta.user else 0 end otheruser, '+
	'case when tl.user=? then tm.VIPType when tl.linkuser=? then ta.VIPType else 0 end otherVIPType, '+
	'case when tl.user=? then tm.compName when tl.linkuser=? then ta.compName else \'\' end otherusercompName, '+
	'case when tl.user=? then tm.video when tl.linkuser=? then ta.video else \'\' end otheruservideo, '+
	'case when tl.user=? then tm.information when tl.linkuser=? then ta.information else \'\' end otheruserinformation, '+
	'case when tl.user=? then tm.advinfo when tl.linkuser=? then ta.advinfo else \'\' end otheruseradvinfo, '+
	'case when tl.user=? then tm.mobi when tl.linkuser=? then IFNULL(ta.mobi,\'\') else \'\' end othermobi, '+
	'case when tl.user=? then tm.balance when tl.linkuser=? then ta.balance else 0 end otherbalance, '+
	'IFNull(tl.createtime,\'\') createtime, IFNull(tl.updatetime,\'\') updatetime, '+
	'tv.ISUser, tv.ISEV, tv.ISIM, tv.ISHUser, tv.ISHEV, tv.ISHIM, tin.Message FootMessage, '+
	'IFNull(tl.groupid,0) groupid, IFNull(tl.groupname,\'\') groupname, CONCAT(tc.name, \'-\', td.portName) content '+
	'FROM wm_userchat AS tl ' +
	'LEFT JOIN v_user AS ta ON ta.user = tl.user ' +
	'LEFT JOIN v_user AS tm on tl.linkuser = tm.user ' +
	'LEFT JOIN v_userByV AS tv ON tv.user=? '+
	'LEFT JOIN v_balance tvb on tl.user = tvb.user AND tvb.curr =1 '+
	'LEFT JOIN wm_indu AS tc ON ta.indu = tc.indu ' +
	'LEFT JOIN wm_port AS td ON ta.`port` = td.`port` ' +
	'LEFT JOIN wm_follow AS tfol ON tfol.followuser = ? AND (tfol.followeduser=ta.user OR tfol.followeduser=tl.linkuser) AND tfol.groupEnble=1 ' +
	'LEFT JOIN wm_interact tin ON tin.Type = \'VIPCHATFOOT\' '+
	'WHERE tl.userchat = ? LIMIT 1;',
	[user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,userchat], callback);
};

//详情chat
module.exports.getvipuserByuser = function(vipuser, userchat, user, callback) { //1435 GD的号
	console.log('vipuser='+vipuser);
	console.log('user2='+user);
	console.log('userchat='+userchat);
	mysql_query('SELECT ta.user, IFNull(tl.userchat,0) userchat, tc.`name` induName, td.portName portName, ta.`user` vipuser, ta.`name` vipname, '+
	'ta.compAlia vipcompAlia, tl.linkuser, IFNull(tl.groupid,0) groupid, IFNull(tl.groupname,\'\') groupname, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, ' +
	'IFNull(tl.createtime,\'\') createtime, IFNull(tl.updatetime,\'\') updatetime, CONCAT(tc.`name`, \'-\', td.portName) content, '+
	'IFNULL(tw.user,1435) platuser, IFNULL(tg.`user`,0) curruser, IFNULL(tg.groupname,\'\') groupshowname '+
	'FROM v_user AS ta ' +
	'LEFT JOIN wm_userchat AS tl ON ta.user = tl.user AND tl.userchat=? AND tl.groupEnble=1 ' +
	'LEFT JOIN wm_groupuser AS tg ON tl.groupid = tg.groupid AND tg.`user`=? AND IFNULL(tg.groupid,0) >0 '+
	'LEFT JOIN v_user AS tm on tl.linkuser = tm.user ' +
	'LEFT JOIN wm_indu AS tc ON ta.indu = tc.indu ' +
	'LEFT JOIN wm_port AS td ON ta.`port` = td.`port` ' +
	'LEFT JOIN (select platUser, userAcco, mobi, email FROM wm_platUser WHERE IsBBVip=1 Limit 1) tp ON 1=1 '+
	'LEFT JOIN wm_user tw ON tw.userAcco = tp.email '+
	'WHERE ta.user = ? LIMIT 1;',
	[userchat, user,vipuser], callback);
};

