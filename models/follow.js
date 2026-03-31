'use strict';

var mysql_query = require('../mysql/mysql_query');

//关注人员数量，以及最大可关注人员
module.exports.getfollowusercounts = function(user, VIPType, callback) {
	console.log('VIPType='+VIPType);
	var param= [];
	var sql = 'SELECT A.followCount,IFNULL(D.MaxCount,0)+0 MaxCount FROM '+
	'(SELECT COUNT(1) followCount FROM wm_follow where followuser = ? and groupEnble=1) A '+
	'LEFT JOIN (SELECT substring(Content,?,3) MaxCount FROM wm_SysRemark WHERE Code = \'FOL\') D ON 1=1; ';
	param.push(user,3*(VIPType-1)+1);	
	mysql_query(sql, param, callback);
};

//粉丝人员数量
module.exports.getfollowedusercounts = function(user, callback) {
	var param= [];
	var sql = 'SELECT COUNT(1) followedCount FROM wm_follow where followeduser = ? and groupEnble=1;';
	param.push(user);	
	mysql_query(sql, param, callback);
}

//关注人员
module.exports.getfollowusers = function(followuser, name, followgroup, callback) {
	var param= [];
	var sql = 'SELECT ta.follow,ta.followuser,ta.followeduser,ta.followeduser otheruser, ta.followgroup,ta.groupid, ta.groupname, IFNULL(tw.follow,0) followed, '+
	'tb.userAcco,tb.wxtoken,IFNULL(tb.headlogostr,\'\') headlogostr, tb.VIPType,tb.name,tb.compAlia,IFNULL(ta.groupname,\'\') remark, '+
	'IFNULL(tg.followgroupname,\'\') followgroupname, IFNULL(tq.mobi,\'\') platmobi, IFNULL(tq.email,\'\') platemail FROM wm_follow ta '+
	'LEFT JOIN (SELECT follow, followeduser, followuser FROM wm_follow where followeduser = ?) tw ON ta.followeduser = tw.followuser '+
	'LEFT JOIN v_user tb ON ta.followeduser = tb.user '+
	'LEFT JOIN v_user td ON ta.followuser = td.user '+
	'LEFT JOIN wm_platUser tq ON td.WmbbplatUser = tq.platUser '+
	'LEFT JOIN wm_followgroup tg ON ta.followgroup = tg.followgroup '+
	'WHERE ta.followuser=? AND ta.groupEnble=1 ';
	param.push(followuser,followuser);
	if (name&&name!='') {
		name = '%' + name + '%';
		sql += 'AND (tb.name LIKE ? OR tb.compAlia LIKE ? OR ta.groupname LIKE ?) ';
		param.push(name,name,name);
	}
	if (followgroup && followgroup > 0) {
		sql += 'AND (ta.followgroup = ?) ';
		param.push(followgroup);
	}
	sql += ';';
	
	mysql_query(sql, param, callback);
};

//粉丝
module.exports.getusersbyfollow = function(followeduser, name, followgroup, callback) {
	console.log('followgroup='+followgroup);
	var param= [];
	var sql = 'SELECT ta.follow,ta.followeduser,ta.followuser, ta.followuser otheruser, ta.followgroup, ta.groupid, ta.groupname, IFNULL(tw.follow,0) followed,'+
	'tb.userAcco,tb.wxtoken,IFNULL(tb.headlogostr,\'\') headlogostr, tb.VIPType,tb.name,tb.compAlia,IFNULL(ta.groupname,\'\') remark, '+
	'IFNULL(tg.followgroupname,\'\') followgroupname, IFNULL(ta.groupEnble,0) groupEnble, IFNULL(tq.mobi,\'\') platmobi, IFNULL(tq.email,\'\') platemail FROM wm_follow ta '+
	'LEFT JOIN (SELECT follow, followeduser, followuser FROM wm_follow where followuser = ? AND groupEnble=1) tw ON ta.followuser = tw.followeduser '+
	'LEFT JOIN v_user tb ON ta.followuser = tb.user '+
	'LEFT JOIN v_user td ON ta.followeduser = td.user '+
	'LEFT JOIN wm_platUser tq ON td.WmbbplatUser = tq.platUser '+
	'LEFT JOIN wm_followgroup tg ON ta.followgroup = tg.followgroup '+
	'WHERE ta.followeduser=? AND ta.groupEnble=1 ';
	param.push(followeduser,followeduser);
	if (name&&name!='') {
		name = '%' + name + '%';
		sql += 'AND (tb.name LIKE ? OR tb.compAlia LIKE ? OR ta.groupname LIKE ?) ';
		param.push(name,name,name);
	}
	if (followgroup && followgroup > 0) {
		sql += 'AND (ta.followgroup = ?)  ';
		param.push(followgroup);
	}
	sql += ';';
	
	mysql_query(sql, param, callback);
};

//互关人员数量
module.exports.geteachotherfollowcounts = function(user, callback) {
	var param= [];
	var sql = 'SELECT count(1) eachotherCount FROM '+
	'(SELECT follow,followeduser, followuser, groupid, followgroup, groupname FROM wm_follow WHERE followuser = ? AND groupEnble=1) ta '+
	'INNER JOIN (SELECT followeduser, followuser FROM wm_follow WHERE followeduser = ? AND groupEnble=1) tb ON ta.followeduser = tb.followuser '+
	'LEFT JOIN v_user tc ON ta.followeduser=tc.user '+
	'LEFT JOIN v_user td ON ta.followuser=td.user '+
	'LEFT JOIN wm_platUser tq ON td.WmbbplatUser=tq.platUser '+
	'LEFT JOIN wm_followgroup tg ON ta.followgroup=tg.followgroup WHERE 1=1;';
	param.push(user,user);
	mysql_query(sql, param, callback);
};

//互关人员
module.exports.geteachotherfollow = function(followuser, name, followgroup, callback) {
	console.log('name='+name);
	var param= [];
	var sql = 'SELECT ta.follow,ta.followuser,ta.followgroup,ta.followeduser,ta.followgroup, ta.groupid, ta.groupname,'+
	'tc.userAcco,tc.wxtoken,IFNULL(tc.headlogostr,\'\') headlogostr,tc.VIPType,tc.name,tc.compAlia,IFNULL(ta.groupname,\'\') remark, '+ 
	'IFNULL(tg.followgroupname,\'\') followgroupname, IFNULL(tq.mobi,\'\') platmobi, IFNULL(tq.email,\'\') platemail FROM '+
	'(SELECT follow,followeduser, followuser, groupid, followgroup, groupname FROM wm_follow WHERE followuser = ? AND groupEnble=1) ta '+
	'INNER JOIN (SELECT followeduser, followuser FROM wm_follow WHERE followeduser = ? AND groupEnble=1) tb ON ta.followeduser = tb.followuser '+
	'LEFT JOIN v_user tc ON ta.followeduser=tc.user '+
	'LEFT JOIN v_user td ON ta.followuser=td.user '+
	'LEFT JOIN wm_platUser tq ON td.WmbbplatUser=tq.platUser '+
	'LEFT JOIN wm_followgroup tg ON ta.followgroup=tg.followgroup WHERE 1=1 ';
	param.push(followuser,followuser);
	if (name&&name!='') {
		name = '%' + name + '%';
		sql += 'AND (tc.name LIKE ? OR tc.compAlia LIKE ? OR ta.groupname LIKE ?) ';
		param.push(name,name,name);
	}
	if (followgroup && followgroup > 0) {
		sql += 'AND (ta.followgroup = ?)  ';
		param.push(followgroup);
	}
	sql += ';';
	console.log(sql);
	mysql_query(sql, param, callback);
};

//详情
module.exports.getfollowdetail = function(follow, user, callback) {
	var param= [];
	var sql = 'SELECT ta.follow, ta.followuser,ta.followgroup,ta.followeduser,tb.name followusername, td.name followedusername, ta.groupid,'+
	'ta.groupname, tf.followgroupname, IFNULL(tg.`user`,0) curruser, IFNULL(tg.groupname,\'\') groupshowname FROM wm_follow ta '+
	'LEFT JOIN wm_user tb ON ta.followuser = tb.user '+
	'LEFT JOIN wm_user td ON ta.followeduser = td.user '+
	'LEFT JOIN wm_followgroup tf ON ta.followgroup = tf.followgroup '+
	'LEFT JOIN wm_groupuser tg ON tg.groupid = ta.groupid AND tg.`user`= ? AND IFNULL(tg.groupid,0) >0 '+
	'WHERE ta.follow =?;';
	param.push(user,follow);
	mysql_query(sql, param, callback);
};

//添加关注组
module.exports.newfollow = function(followuser, followeduser, groupid, callback) {
	console.log('followuser='+followuser);
	console.log('followeduser='+followeduser);
	console.log('groupid='+groupid);
	var param= [];
	var sql = 'INSERT INTO wm_follow (followuser,followeduser,followgroup,groupid,groupEnble,createtime) VALUES (?,?,0,?,1,Now());';
	param.push(followuser,followeduser,groupid);
	mysql_query(sql, param, callback);
};

//验证关注组名存在
module.exports.exitsfollowgroup = function(followuser, followgroupname, callback) {
	var param= [];
	var sql = 'SELECT ta.followgroup FROM wm_followgroup ta '+
	'WHERE ta.followuser=? AND ta.followgroupname=?;';
	param.push(followuser,followgroupname);
	mysql_query(sql, param, callback);
};

//添加关注组
module.exports.newfollowgroup = function(followuser, followgroupname, callback) {
	console.log('followuser='+followuser);
	console.log('followgroupname='+followgroupname);
	var param= [];
	var sql = 'INSERT INTO wm_followgroup (followuser,followgroupname) VALUES (?,?);';
	param.push(followuser,followgroupname);
	mysql_query(sql, param, callback);
};

//关注取消，再关注，移除粉丝
module.exports.EditfollowEnble = function(follow, groupEnble, callback) {
	console.log('follow='+follow);
	console.log('groupEnble='+groupEnble);
	var param= [];
	var sql = 'UPDATE wm_follow set groupEnble=? WHERE follow=?;';
	param.push(groupEnble,follow);
	mysql_query(sql, param, callback);
};

//获取分组
module.exports.Getfollowgroup = function(followuser, followeduser, callback) {
	var param= [];
	var sql = 'SELECT ta.followgroup, ta.followgroupname, IF(IFNULL(tb.follow,0)>0,IFNULL(tb.followgroup,0),0) followedgroup FROM wm_followgroup ta '+
	'LEFT JOIN (SELECT follow, followgroup FROM wm_follow WHERE followuser=? AND followeduser=?) tb ON ta.followgroup = tb.followgroup '+
	'WHERE ta.followuser=?;';
	param.push(followuser,followeduser,followuser);
	mysql_query(sql, param, callback);
};

//更改分组
module.exports.Editfollowgroup = function(follow, followgroup, callback) {
	var param= [];
	var sql = 'UPDATE wm_follow set followgroup=? WHERE follow=?;';
	param.push(followgroup,follow);
	mysql_query(sql, param, callback);
};

//备注
module.exports.Editfollowgroupname = function(follow, groupname, callback) {
	var param= [];
	var sql = 'UPDATE wm_follow set groupname=? WHERE follow=?;';
	param.push(groupname,follow);
	mysql_query(sql, param, callback);
};

//关注验证存在
module.exports.exitsfollow = function(followuser, followeduser, callback) {
	var param= [];
	var sql = 'SELECT ta.follow, ta.followuser,ta.followeduser,ta.groupEnble, ta.groupid FROM wm_follow ta '+
	'WHERE ta.followuser=? AND ta.followeduser=?;';
	param.push(followuser,followeduser);
	mysql_query(sql, param, callback);
};

//详情chat
module.exports.getfollowchat = function(follow, user, callback) { 
	mysql_query('SELECT ta.user, tl.follow, tc.name induName, td.portName portName, '+
	'tl.followuser, ta.name followname, ta.compAlia followcompAlia, tl.followeduser, IFNULL(tfol.follow,0) followed, ' +
	'case when tl.followuser=? then tl.followeduser when tl.followeduser=? then ta.user else 0 end otheruser, '+
	'case when tl.followuser=? then tm.VIPType when tl.followeduser=? then ta.VIPType else 0 end otherVIPType, '+
	'case when tl.followuser=? then tm.compName when tl.followeduser=? then ta.compName else \'\' end otherusercompName, '+
	'case when tl.followuser=? then tm.video when tl.followeduser=? then ta.video else \'\' end otheruservideo, '+
	'case when tl.followuser=? then tm.information when tl.followeduser=? then ta.information else \'\' end otheruserinformation, '+
	'case when tl.followuser=? then tm.advinfo when tl.followeduser=? then ta.advinfo else \'\' end otheruseradvinfo, '+
	'case when tl.followuser=? then tm.mobi when tl.followeduser=? then IFNULL(ta.mobi,\'\') else \'\' end othermobi, '+
	'case when tl.followuser=? then tm.balance when tl.followeduser=? then ta.balance else 0 end otherbalance, '+
	'IFNull(tl.createtime,\'\') createtime, IFNull(tl.updatetime,\'\') updatetime, '+
	'tv.ISUser, tv.ISEV, tv.ISIM, tv.ISHUser, tv.ISHEV, tv.ISHIM, tin.Message FootMessage, '+
	'IFNull(tl.groupid,0) groupid, IFNull(tl.groupname,\'\') groupname, CONCAT(tc.name, \'-\', td.portName) content '+
	'FROM wm_follow AS tl ' +
	'LEFT JOIN v_user AS ta ON ta.user = tl.followuser ' +
	'LEFT JOIN v_user AS tm on tl.followeduser = tm.user ' +
	'LEFT JOIN v_userByV AS tv ON tv.user=? '+
	'LEFT JOIN wm_indu AS tc ON ta.indu = tc.indu ' +
	'LEFT JOIN wm_port AS td ON ta.`port` = td.`port` ' +
	'LEFT JOIN wm_follow AS tfol ON tfol.followuser = ? AND (tfol.followeduser=tl.followuser OR tfol.followeduser=tl.followeduser) AND tfol.groupEnble=1 ' +
	'LEFT JOIN wm_interact tin ON tin.Type = \'VIPCHATFOOT\' '+
	'WHERE tl.follow = ? LIMIT 1;',
	[user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,follow], callback);
};
