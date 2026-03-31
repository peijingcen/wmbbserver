'use strict';

var mysql_query = require('../mysql/mysql_query');

//总行数
module.exports.getexhibitionCount = function(user, Type, callback) {
	var param = [];
	var sql = 'SELECT COUNT(ta.exhibition) AS totalRows FROM wm_exhibition ta where 1=1 ';
	if (Type==1) {
		sql += 'and ta.senduser=? ';
		param.push(user);
	} else if (Type==2) {
		sql += 'and ta.senduser<>? ';
		param.push(user);
	} else if (Type==3) {
		sql += 'and ta.acuser=? ';
		param.push(user);
	}
	sql += ';';
	mysql_query(sql, param, callback);
};

//列表
module.exports.getexhibitions = function(rowCount, pageIndex, user, Type, callback) {
	var param = [];
	var sql = 'SELECT ta.exhibition, td.exhibitionitem, ta.Title, ta.senduser, tb.userAcco senduserAcco, ta.acuser, tc.userAcco acuserAcco, '+
		'tb.compName sendcompName, tb.compAlia sendcompAlia, tc.compName accompName, tc.compAlia accompAlia, IF(DATEDIFF(NOW(),ta.exdate) <= 0,1,0) isBuy, '+
		'ta.addr, ta.tel, ta.exdate, ta.extime, ta.pernum, ta.content, ta.stat, IFNULL(ta.createdatetime, \'\') createdatetime,  '+
		'IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, IFNULL(td.groupid,0) groupid, IFNULL(td.groupname,\'\') groupname '+
		'FROM wm_exhibition ta '+
		'LEFT JOIN v_user tb on ta.senduser = tb.user ' +
		'LEFT JOIN v_user tc on ta.acuser = tc.user ' + 
		'LEFT JOIN wm_platUser tp ON tb.BBplatUser = tp.platUser '+
		'LEFT JOIN wm_exhibitionitem td on ta.exhibition = td.exhibition and td.user =? and td.groupEnble=1 '+
		'where 1=1 ';
		param.push(user);
	if (Type==1) {
		sql += 'and ta.senduser=? ';
		param.push(user);
	} else if (Type==2) {
		sql += 'and td.user=? ';
		param.push(user);
	} else if (Type==3) {
		sql += 'and ta.senduser<>? and DATEDIFF(ta.exdate,NOW()) >=0 ';
		param.push(user);
	}
	sql += 'order by ta.exhibition desc ';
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

//列表Nulluser
module.exports.getexhibitionsNulluser = function(rowCount, pageIndex, callback) {
	var param = [];
	var sql = 'SELECT ta.exhibition, ta.Title, ta.senduser, tb.userAcco senduserAcco, ta.acuser, tc.userAcco acuserAcco, '+
		'tb.compName sendcompName, tc.compName accompName, IF(DATEDIFF(NOW(),ta.exdate) <= 0,1,0) isBuy, '+
		'ta.addr, ta.tel, ta.exdate, ta.extime, ta.pernum, ta.content, ta.stat, IFNULL(ta.createdatetime, \'\') createdatetime, '+
		'IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail '+
		'FROM wm_exhibition ta '+
		'LEFT JOIN v_user tb on ta.senduser = tb.user ' +
		'LEFT JOIN v_user tc on ta.acuser = tc.user ' + 
		'LEFT JOIN wm_platUser tp ON tb.BBplatUser = tp.platUser '+
		'where DATEDIFF(ta.exdate,NOW()) >=0 ';
	sql += 'order by ta.exhibition desc ';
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

//新建
module.exports.newexhibition = function(Title, senduser, addr, tel, exdate, extime, pernum, content, callback) {
	mysql_query('INSERT INTO wm_exhibition (Title, senduser, acuser, addr, tel, exdate, extime, pernum, content, stat, createdatetime) VALUES (?,?,0,?,?,?,?,?,?,0,Now());', 
	[Title, senduser, addr, tel, exdate, extime, pernum, content], callback);
};

//竞拍
module.exports.newexhibitionitem = function(exhibition, user, groupid, groupname, callback) {
	mysql_query('INSERT INTO wm_exhibitionitem (exhibition, user, groupid, groupname, groupEnble, acdatetime, signin) VALUES (?,?,?,?,1,Now(),0);', 
	[exhibition, user, groupid, groupname], callback);
};

//验证存在性
module.exports.existsexhibitionitem = function(exhibition, user, callback) {
	mysql_query('SELECT 1 FROM wm_exhibitionitem WHERE exhibition=? and user=?;', [exhibition,user], callback);
};

//验证存在性
module.exports.IsexhibitionBuy = function(exhibition, user, callback) {
	mysql_query('SELECT 1 FROM wm_exhibitionitem WHERE exhibition=? and user=?;', [exhibition,user], callback);
};

//
module.exports.getexhibitionitems = function(exhibition, user, callback) {
	console.log('exhibition='+exhibition);
	var param =[];
	var sql = 'SELECT ta.exhibitionitem, ta.exhibition, tb.Title, tb.senduser, tc.userAcco senduserAcco, tc.name sendname, tc.compName sendcompName,  '+
		'td.user acuser, td.userAcco acuserAcco, td.name acname, td.compName accompName, td.mobi acmobi, IFNULL(ta.groupid,0) groupid, IFNULL(ta.groupname,\'\') groupname, '+
		'tb.addr, tb.tel, tb.exdate, tb.extime, tb.pernum, tb.content, tb.stat, ta.acdatetime, ta.signin, IFNULL(tun.unread,0) unread FROM wm_exhibitionitem ta '+
		'left join wm_exhibition tb on ta.exhibition = tb.exhibition ' + 
		'left join v_user tc on tb.senduser = tc.user ' +
		'left join v_user td on ta.user = td.user ' +
		'LEFT JOIN (select count(1) unread, ID from wm_chatscan where hadread=0 AND user=? AND EType=\'EXM\' group by ID) tun ON tun.ID = ta.exhibitionitem '+
		'WHERE 1=1 ';
		param.push(user);
	if (exhibition>0) {
		sql+= 'and ta.exhibition= ? AND IFNULL(ta.groupEnble,0)=1';
		param.push(exhibition);
	}
	sql+=';';
	console.log(sql);
	mysql_query(sql, param, callback); 
};

module.exports.getbuyexhibitionitems = function(user, callback) {
	var param =[];
	var sql = 'SELECT ta.exhibitionitem, ta.exhibition, tb.Title, tb.senduser, tc.userAcco senduserAcco, tc.name sendname, tc.compName sendcompName,  '+
		'td.user acuser, td.userAcco acuserAcco, td.name acname, td.compName accompName, td.mobi acmobi, IFNULL(tb.createdatetime, \'\') createdatetime, '+
		'tb.addr, tb.tel, tb.exdate, tb.extime, tb.pernum, tb.content, tb.stat, ta.acdatetime, IFNULL(tun.unread,0) unread FROM wm_exhibitionitem ta '+
		'left join wm_exhibition tb on ta.exhibition = tb.exhibition ' + 
		'left join v_user tc on tb.senduser = tc.user ' +
		'left join v_user td on ta.user = td.user ' +
		'LEFT JOIN (select count(1) unread, ID from wm_chatscan where hadread=0 AND user=? AND EType=\'EXM\' group by ID) tun ON tun.ID = ta.exhibitionitem '+
		'WHERE ta.user=? AND IFNULL(ta.groupEnble,0)=1 ';
		param.push(user,user);
	sql+=';';
	console.log(sql);
	mysql_query(sql, param, callback); 
};

//详情
module.exports.getexhibition = function(exhibition, user, callback) {
	var sql = 'SELECT ta.exhibition, ta.KeyFields, IFNULL(td.exhibitionitem,0) exhibitionitem, ta.Title, IFNULL(tem.yycount,0) yycount, ifNull(td.groupid,0) groupid, ifNull(td.groupname,\'\') groupname, '+
	'ta.senduser, tb.userAcco senduserAcco, tb.wxtoken sendwxtoken, IFNULL(tb.wshowname,\'\') sendwshowname, tb.comp sendcomp, tb.compAlia sendcompAlia, tb.compName sendcompName, '+
	'td.user, tc.userAcco acuserAcco, tc.wxtoken acwxtoken, IFNULL(tc.wshowname,\'\') acwshowname, tc.comp accomp, tc.compAlia accompAlia, tc.compName accompName, '+
	'IF(DATEDIFF(NOW(),ta.exdate) <= 0,1,0) isBuy, IF(substring(texm.Content,1,1)-tb.VIPType>=0,1,0) IsExm, IFNULL(td.signin,0) signin, '+
	'ta.addr, ta.tel, ta.exdate, ta.extime, ta.pernum, ta.content, ta.stat, IFNULL(ta.createdatetime, \'\') createdatetime, ta.inviteMessage, '+
	'IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, IF(IFNULL(ty.user,0)>0,IFNULL(ty.user,0),IFNULL(tw.user,1416)) platuser, tin.Message FirstMessage '+
	'FROM wm_exhibition ta '+
	'LEFT JOIN v_user tb on ta.senduser = tb.user ' +
	'LEFT JOIN wm_exhibitionitem td on ta.exhibition = td.exhibition and td.user =? AND td.groupEnble=1 '+
	'LEFT JOIN v_user tc on td.user = tc.user ' +
	'LEFT JOIN wm_SysRemark texm on texm.code = \'EXM\' '+
	'LEFT JOIN wm_interact tin on tin.Type = \'EXMCHATFIRST\' '+
	'LEFT JOIN wm_platUser tp ON tb.BBplatUser = tp.platUser '+
	'LEFT JOIN wm_platUser tq ON ta.platUseruserAcco = tq.userAcco '+
	'LEFT JOIN wm_user tw ON tw.userAcco = tp.email '+
	'LEFT JOIN wm_user ty ON ty.userAcco = tq.email '+
	'LEFT JOIN (select count(1) yycount, exhibition from wm_exhibitionitem group by exhibition) tem on ta.exhibition = tem.exhibition '+
	'WHERE ta.exhibition= ? LIMIT 1;';	
	mysql_query(sql, [user,exhibition], callback);
};

//分享
module.exports.getexhibitionByKeyFields = function(KeyFields, user, callback) { 
	var sql = 'SELECT ta.exhibition, ta.KeyFields, IFNULL(td.exhibitionitem,0) exhibitionitem, ta.Title, IFNULL(tem.yycount,0) yycount, ifNull(td.groupid,0) groupid, ifNull(td.groupname,\'\') groupname, '+
	'ta.senduser, tb.userAcco senduserAcco, tb.wxtoken sendwxtoken, IFNULL(tb.wshowname,\'\') sendwshowname, tb.comp sendcomp, tb.compAlia sendcompAlia, tb.compName sendcompName, '+
	'td.user, tc.userAcco acuserAcco, tc.name acname, tc.wxtoken acwxtoken, IFNULL(tc.wshowname,\'\') acwshowname, tc.comp accomp, tc.compAlia accompAlia, tc.compName accompName, '+ 
	'td.acdatetime, IF(DATEDIFF(NOW(),ta.exdate) <= 0,1,0) isBuy, IF(substring(texm.Content,1,1)-tb.VIPType>=0 ,1,0) IsExm, IFNULL(tvb.balance,0) vbalance, IFNULL(tb.Payment,\'\') Payment, '+
	'ta.addr, ta.tel, ta.exdate, ta.extime, ta.pernum, ta.content, ta.stat, IFNULL(ta.createdatetime, \'\') createdatetime, '+
	'IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, IFNULL(tw.user,0) platuser, tin.Message FirstMessage '+
	'FROM wm_exhibition ta '+
	'LEFT JOIN v_user tb on ta.senduser = tb.user ' +
	'LEFT JOIN wm_exhibitionitem td on ta.exhibition = td.exhibition and td.user =? AND td.groupEnble=1 '+
	'LEFT JOIN v_user tc on td.user = tc.user ' +
	'LEFT JOIN wm_SysRemark texm on texm.code = \'EXM\' '+
	'LEFT JOIN wm_interact tin on tin.Type = \'EXMCHATFIRST\' '+
	'LEFT JOIN wm_platUser tp ON tb.BBplatUser = tp.platUser '+
	'LEFT JOIN wm_user tw ON tw.userAcco = tp.email '+
	'LEFT JOIN v_balance tvb on ta.senduser = tvb.user AND tvb.curr =1 '+
	'LEFT JOIN (select count(1) yycount, exhibition from wm_exhibitionitem group by exhibition) tem on ta.exhibition = tem.exhibition '+
	'WHERE ta.KeyFields= ? LIMIT 1;';	
	mysql_query(sql, [user,KeyFields], callback);
};

//改变状态
module.exports.editstat = function(exhibition, stat, callback) {
	console.log('exhibition='+exhibition);
	console.log('stat='+stat);
	mysql_query('UPDATE wm_exhibition SET stat = ? WHERE exhibition = ?;', 
	[stat,exhibition], callback);
};

//详情
module.exports.getexhibitionitem = function(exhibitionitem, user, callback) {
	console.log('exhibitionitem='+exhibitionitem);
	var sql = 'SELECT ta.exhibitionitem, ta.exhibition, tb.Title, tb.senduser, tc.userAcco senduserAcco, td.user acuser, td.userAcco acuserAcco, td.name acname, '+
		'tc.compName sendcompName, td.compName accompName, td.mobi actel, tb.addr, tb.tel, tb.exdate, tb.extime, tb.pernum, tb.content, tb.stat, '+
		'ta.acdatetime, IF(DATEDIFF(NOW(),tb.exdate) <= 0,1,0) isBuy, ifNull(ta.groupid,0) groupid, ifNull(ta.groupname,\'\') groupname, '+
		'IFNULL(ta.groupid,0) groupid, IFNULL(ta.groupname,\'\') groupname, IFNULL(tg.groupname,\'\') groupshowname, tin.Message FootMessage, '+
		'IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, IFNULL(tw.user,0) platuser, IFNULL(tg.`user`,0) curruser '+
		'FROM wm_exhibitionitem ta '+
		'LEFT JOIN wm_exhibition tb on ta.exhibition = tb.exhibition ' + 
		'LEFT JOIN v_user tc on tb.senduser = tc.user ' +
		'LEFT JOIN v_user td on ta.user = td.user ' +
		//'LEFT JOIN wm_groupuser tg ON tg.ID = ta.exhibitionitem AND tg.`user`= ? AND IFNULL(tg.EType,\'\')=\'EXM\' '+
		'LEFT JOIN wm_groupuser tg ON tg.groupid = ta.groupid AND tg.`user`= ? AND IFNULL(tg.groupid,0) >0 '+
		'LEFT JOIN wm_platUser tp ON tc.WmbbplatUser = tp.platUser '+ 
		'LEFT JOIN wm_user tw ON tw.userAcco = tp.email '+
		'LEFT JOIN wm_interact tin ON tin.Type = \'EXMCHATFOOT\' '+
		'WHERE ta.exhibitionitem= ? LIMIT 1;';	
	mysql_query(sql, [user, exhibitionitem], callback);
};

//改变状态
module.exports.editExmNum = function(comp, callback) {
	mysql_query('UPDATE wm_comp SET ExmNum = ExmNum-1 WHERE comp = ?;', 
	[comp], callback);
};

//签到
module.exports.editexhibitionitemsignin = function(exhibitionitem, callback) {
	mysql_query('UPDATE wm_exhibitionitem SET signin = 1 WHERE exhibitionitem = ?;', 
	[exhibitionitem], callback);
};

//获取发送沙龙的权限
module.exports.GetExmVIPTypeWMBB = function(platUser, callback) {
	var sql ='select tb.platUser, IFNULL(tb.QRCodestr,\'\') QRCodestr, substring(ta.Content,1,1)+0 ExmVIPType from wm_SysRemark ta '+
	'left join wm_platUser tb on tb.platUser = ? '+
	'where ta.code = \'EXM\';';
	mysql_query(sql, [platUser], callback);
};

