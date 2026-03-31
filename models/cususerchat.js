'use strict';

var mysql_query = require('../mysql/mysql_query');

//详情chat
module.exports.getcususerchat = function(cususerchat, user, callback) {
	mysql_query('SELECT ta.user, tl.cususerchat, ta.`user` cususer, ta.name cusname, ta.compAlia cuscompAlia, tl.linkuser, '+
	'tb.servName, tl.depaPort, td.portName depaportName, tl.destPort, te.portName destportName, '+
	'case when ta.user=? then tl.user when tl.linkuser=? then ta.user else 0 end otheruser, '+
	'case when ta.user=? then tm.VIPType when tl.linkuser=? then ta.VIPType else 0 end otherVIPType, '+
	'case when ta.user=? then tm.compName when tl.linkuser=? then ta.compName else \'\' end otherusercompName, '+
	'case when ta.user=? then tm.video when tl.linkuser=? then ta.video else \'\' end otheruservideo, '+
	'case when ta.user=? then tm.information when tl.linkuser=? then ta.information else \'\' end otheruserinformation, '+
	'case when ta.user=? then tm.advinfo when tl.linkuser=? then ta.advinfo else \'\' end otheruseradvinfo, '+
	'case when ta.user=? then tm.mobi when tl.linkuser=? then IFNULL(ta.mobi,\'\') else \'\' end othermobi, '+
	'case when ta.user=? then tm.balance when tl.linkuser=? then ta.balance else 0 end otherbalance, '+
	'IFNull(tl.createtime,\'\') createtime, IFNull(tl.updatetime,\'\') updatetime, IFNull(tl.groupid,0) groupid, IFNull(tl.groupname,\'\') groupname, '+
	'tv.ISUser, tv.ISEV, tv.ISIM, '+
	'CONCAT(tb.servName, \'-\', td.portName, \'-\', te.portName ) content ' +
	'FROM wm_cususerchat AS tl ' +
	'LEFT JOIN v_user AS ta ON ta.user = tl.user ' +
	'LEFT JOIN v_user AS tm on tl.linkuser = tm.user ' +
	'LEFT JOIN wm_serv AS tb ON tl.serv = tb.serv ' +
	'LEFT JOIN wm_port AS td ON tl.depaPort = td.`port` ' +
	'LEFT JOIN wm_port AS te ON tl.destPort = te.`port` ' +
	'LEFT JOIN v_userByB AS tv ON tv.user=? '+
	'WHERE tl.cususerchat = ? LIMIT 1;',
	[user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,cususerchat], callback);
};

//新建
module.exports.newcususerchat = function(user,linkuser,serv,depaPort,depaLine,destPort,destLine,groupid,groupname,callback) {
	mysql_query('INSERT INTO wm_cususerchat (user,linkuser,serv,depaPort,depaLine,destPort,destLine,groupid,groupname,createtime,updatetime,groupEnble) VALUES (?,?,?,?,?,?,?,?,?,Now(),Now(),1);', [user,linkuser,serv,depaPort,depaLine,destPort,destLine,groupid,groupname], callback);
};

//验证存在性
module.exports.existscususerchat = function(user, linkuser, callback) {
	mysql_query('SELECT 1 FROM wm_cususerchat WHERE user=? AND linkuser=? AND IsEv = -1;', [user,linkuser], callback);
};

//更新时间
module.exports.chgupdateTime = function(cususerchat, lastuser, callback) {
	mysql_query('update wm_cususerchat set updateTime = Now(), lastuser=? where cususerchat=?;',
	[lastuser,cususerchat], callback);
}


//判断当日被访问数
module.exports.getcususerchatTime = function(user, callback) {
	var sql ='select A.cusc,B.bcusc,IF(B.bcusc>A.cusc,1,0) ISV from '+
	'(select count(1) cusc from wm_cususerchat where DATEDIFF(NOW(),createtime) = 0 AND user =?) A '+
	'LEFT JOIN (select substring(Content,1,1) bcusc from wm_SysRemark where `Code` = \'CUS\') B ON 1=1;';
	mysql_query(sql,[user], callback);
};

//详情chat
module.exports.getcususerByuser = function(cususerchat, user, callback) {
	mysql_query('SELECT ta.user, tl.cususerchat, ta.`user` cususer, ta.name cusname, ta.compAlia cuscompAlia, tl.linkuser, '+
	'tl.serv, tb.servName, tl.depaPort, td.portName depaportName, tl.destPort, te.portName destportName, tl.depaLine, tl.destLine, '+
	'IFNull(tl.createtime,\'\') createtime, IFNull(tl.updatetime,\'\') updatetime, IFNULL(tg.`user`,0) curruser, '+
	'IFNull(tl.groupid,0) groupid, IFNull(tl.groupname,\'\') groupname, IFNULL(tg.groupname,\'\') groupshowname, '+
	'tv.ISUser, tv.ISEV, tv.ISIM, '+
	'CONCAT(tb.servName, \'-\', td.portName, \'-\', te.portName ) content ' +
	'FROM wm_cususerchat AS tl ' +
	'LEFT JOIN v_user AS ta ON ta.user = tl.user ' +
	'LEFT JOIN v_user AS tm on tl.linkuser = tm.user ' +
	'LEFT JOIN wm_serv AS tb ON tl.serv = tb.serv ' +
	'LEFT JOIN wm_port AS td ON tl.depaPort = td.`port` ' +
	'LEFT JOIN wm_port AS te ON tl.destPort = te.`port` ' +
	'LEFT JOIN v_userByB AS tv ON tv.user=? '+
	'LEFT JOIN wm_groupuser AS tg ON tl.groupid = tg.groupid AND tg.`user`=? AND IFNULL(tg.groupid,0) >0 '+
	'WHERE tl.cususerchat = ? LIMIT 1;',
	[user,user, cususerchat], callback);
};

