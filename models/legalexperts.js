'use strict';

var mysql_query = require('../mysql/mysql_query');

//总行数
module.exports.getlegalexpertsCount = function(legalexperts, callback) {
	var param = [];
	var sql = 'SELECT COUNT(legalexperts) AS totalRows FROM wm_legalexperts where enable =1  ';
	if (legalexperts>0) {
		sql+='and legalexperts = ?';
		param.push(legalexperts);
	}	
	sql+= ';';
	mysql_query(sql, param, callback);
};

//列表
module.exports.getlegalexperts = function(rowCount, pageIndex, user, legalexperts, callback) {
	var param = [];
	var sql = 'SELECT ta.legalexperts, ta.`user` experuser, tb.headlogostr experheadlogostr, '+
	'tb.userAcco experuserAcco, tb.`name` expername, tb.compAlia expercompAlia, tb.mobi,  '+
	'ta.showName, ta.Email, ta.range, ta.introduce, ta.region, ta.enable, IFNULL(tc.legalexpertsitem,0) legalexpertsitem,'+
	'IFNULL(tun.unread,0) unread, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, '+
	'IFNULL(tc.groupid,\'\') groupid, IFNULL(tc.groupname,\'\') groupname, IFNULL(tg.groupname,IFNULL(tc.groupname,\'\')) groupshowname '+
	'FROM wm_legalexperts ta '+
	'LEFT JOIN v_user tb on ta.`user` = tb.`user` '+
	'LEFT JOIN wm_legalexpertsitem tc on tc.legalexperts = ta.legalexperts and tc.groupEnble=1 and tc.askuser =? and tc.legalexpertsitem in (select max(legalexpertsitem) from wm_legalexpertsitem where askuser = ? and groupEnble=1 group by legalexperts) '+
	'LEFT JOIN wm_groupuser tg ON tg.groupid = tc.groupid AND tg.`user`= ? AND IFNULL(tg.groupid,0) >0 AND tg.admi =1 '+
	'LEFT JOIN (select count(1) unread, ID from wm_chatscan where hadread=0 AND user=? AND EType=\'LE\' group by ID) tun ON tun.ID = tc.legalexpertsitem '+
	'LEFT JOIN (select platUser, userAcco, mobi, email FROM wm_platUser WHERE IsLe=1 Limit 1) tp ON 1=1 '+  // 1是GD后台账号
	'where ta.enable =1 ';
	param.push(user,user,user,user);
	if (legalexperts>0) {
		sql+='and ta.legalexperts = ? ';
		param.push(legalexperts);
	}
	sql+='order by ta.orderid ';
	if (rowCount && rowCount != 0) {
		sql += 'limit ?, ? ';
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

//列表
module.exports.getlegalexpertsNulluser = function(rowCount, pageIndex, legalexperts, callback) {
	var param = [];
	var sql = 'SELECT ta.legalexperts, ta.`user` experuser, tb.headlogostr experheadlogostr, '+
	'tb.userAcco experuserAcco, tb.`name` expername, tb.compAlia expercompAlia, tb.mobi,  '+
	'ta.showName, ta.Email, ta.range, ta.introduce, ta.region, ta.enable FROM wm_legalexperts ta '+
	'left join v_user tb on ta.`user` = tb.`user` '+
	'where ta.enable =1 ';
	if (legalexperts>0) {
		sql+='and ta.legalexperts = ? ';
		param.push(legalexperts);
	}	
	sql+='order by ta.orderid ';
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
module.exports.getlegalexpertsItem = function(legalexpertsitem, user, callback) {
	console.log('legalexpertsitem='+legalexpertsitem);
	console.log('user='+user);
	var param = [];
	var sql = 'SELECT tc.legalexpertsitem, ta.legalexperts, ta.`user` experuser, tb.headlogostr experheadlogostr, '+
	'tb.userAcco experuserAcco, tb.`name` expername, tb.compAlia expercompAlia, tb.mobi expermobi, ta.showName, ta.Email, ta.range,'+
	'ta.introduce, ta.region, ta.enable, tc.askuser, IFNULL(tc.groupid,0) groupid, IFNULL(tc.groupname,\'\') groupname, '+
	'IFNULL(tg.groupname,IFNULL(tc.groupname,\'群聊\')) groupshowname, '+
	'IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, IFNULL(tw.user,0) platuser '+
	'FROM wm_legalexperts ta '+
	'INNER JOIN wm_legalexpertsitem tc on tc.legalexperts = ta.legalexperts '+
	'LEFT JOIN v_user tb on ta.`user` = tb.`user` '+
	'LEFT JOIN wm_groupuser tg ON tg.groupid = tc.groupid AND tg.`user`= ? AND IFNULL(tg.groupid,0) >0 AND tg.admi=1 '+
	'LEFT JOIN (select platUser, userAcco, mobi, email FROM wm_platUser WHERE IsLe=1 Limit 1) tp ON 1=1 '+ 
	'LEFT JOIN wm_user tw ON tw.userAcco = tp.email '+
	'WHERE tc.legalexpertsitem=?;';
	param.push(user,legalexpertsitem);
	mysql_query(sql, param, callback);
};

//新建
module.exports.newlegalexperts = function(user,range,introduce,region, callback) {
	mysql_query('INSERT INTO wm_legalexperts (`user`,`range`,introduce,region,`enable`) VALUES (?,?,?,?,1);', [user,range,introduce,region], callback);
};

//验证存在性
module.exports.existslegalexperts = function(user, callback) {
	mysql_query('SELECT 1 FROM wm_legalexperts WHERE `user` = ?;', [user], callback);
};

//状态(1启用，0禁用)
module.exports.editenable = function (legalexperts, enable, callback) {
	mysql_query('update wm_legalexperts set enable = ? where legalexperts = ?;', [enable,legalexperts], callback);
};

//验证存在性
module.exports.existslegalexpertsitem = function(legalexperts,askuser, callback) {
	mysql_query('SELECT 1 FROM wm_legalexpertsitem WHERE legalexperts=? AND askuser=? AND groupEnble=1;', [legalexperts,askuser], callback);
};

//新建对话
module.exports.newlegalexpertsitem = function(legalexperts, askuser, groupid, groupname, callback) {
	console.log('legalexperts='+legalexperts);
	console.log('askuser='+askuser);
	console.log('groupid='+groupid);
	mysql_query('INSERT INTO wm_legalexpertsitem (legalexperts,experuser,askuser,groupid,groupname,createtime,updateTime,groupEnble) SELECT legalexperts,user,?,?,?, Now(),Now(),1 from wm_legalexperts where legalexperts = ? AND `enable` =1 LIMIT 1; ', [askuser,groupid,groupname,legalexperts], callback);
};

module.exports.chgupdateTime = function(legalexpertsitem, callback) {
	mysql_query('update wm_legalexpertsitem set updateTime = Now() where legalexpertsitem=?;',
	[legalexpertsitem], callback);
}

//列表
module.exports.getlegalexpertsItems = function(legalexperts, user, callback) {
	console.log('legalexperts='+legalexperts);
	console.log('user='+user);
	var param = [];
	var sql = 'SELECT ta.legalexpertsitem, ta.legalexperts, ta.experuser, ta.askuser, '+
	'tb.name askname, tb.compAlia askcompAlia, ta.createtime, ta.updateTime, ta.groupid, '+
	'IFNULL(ta.groupname,\'\') groupname, IFNULL(tg.groupname,IFNULL(ta.groupname,\'群聊\')) groupshowname '+
	'FROM wm_legalexpertsitem ta '+
	'LEFT JOIN wm_user tb ON ta.askuser = tb.`user` '+
	'LEFT JOIN wm_groupuser tg ON tg.groupid = ta.groupid AND tg.`user`= ? AND IFNULL(tg.groupid,0) >0 AND tg.admi =1 '+
	'WHERE ta.legalexperts=? AND IFNULL(ta.groupEnble,0)=1 '+
	'ORDER BY ta.legalexpertsitem DESC;';
	param.push(user,legalexperts);
	mysql_query(sql, param, callback);
};

//详情
module.exports.getlegalexpertsItemByuser = function(legalexperts, legalexpertsitem, user, callback) { 
	console.log('legalexperts='+legalexperts);
	console.log('user='+user);
	var param = [];
	var sql = 'SELECT ta.legalexperts, IFNULL(tc.legalexpertsitem,0) legalexpertsitem, ta.`user` experuser, '+
	'tb.userAcco experuserAcco, tb.`name` expername, tb.compAlia expercompAlia, tb.mobi expermobi, '+
	'IFNULL(tc.askuser,0) askuser, td.userAcco askuserAcco, td.`name` askname, td.compAlia askcompAlia, td.headlogostr askheadlogo, '+
	'ta.showName, ta.Email, ta.range, ta.introduce, ta.region, ta.enable, IFNULL(tc.groupid,0) groupid, IFNULL(tc.groupname,\'群聊\') groupname, '+
	'IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, '+
	'IFNULL(tw.user,0) platuser, IFNULL(tg.`user`,0) curruser, IFNULL(tg.groupname,\'\') groupshowname '+
	'FROM wm_legalexperts ta '+
	'LEFT JOIN wm_legalexpertsitem tc on tc.legalexperts = ta.legalexperts AND tc.groupEnble=1 AND tc.legalexpertsitem = ? '+
	'LEFT JOIN wm_groupuser tg ON tc.groupid = tg.groupid AND tg.`user`= ? AND IFNULL(tg.groupid,0) >0 '+
	'LEFT JOIN v_user tb on ta.`user` = tb.`user` '+
	'LEFT JOIN v_user td on tc.askuser = td.`user` '+
	'LEFT JOIN (select platUser, userAcco, mobi, email FROM wm_platUser WHERE IsLe=1 Limit 1) tp ON 1=1 '+ 
	'LEFT JOIN wm_user tw ON tw.userAcco = tp.email '+
	'WHERE ta.legalexperts=?;';
	param.push(legalexpertsitem,user,legalexperts);
	mysql_query(sql, param, callback);
};

