'use strict';

var mysql_query = require('../mysql/mysql_query');
var wmbbuserModel = require('./wmbbusers.js');
var accesstokenModel = require('./accesstoken.js');
var request = require('request');
var moment = require('moment');
var nodemailer = require('nodemailer');
var weixin = require('./weixin.js');

var transporter = nodemailer.createTransport({
	host: 'smtp.mxhichina.com',
	port: 465,
	secure: true,
	auth: {
		user: 'wmbb@wumaobang.com',
		pass: '73-Vk9ff'
	}
});

module.exports.newEnqu = function(userName, serv, depaPort, destPort, enquMemo, callback) {
	var selfenqu;
	var enquer;
	var comp;
	mysql_query('select user, comp from wm_user where userAcco = ? or (mobi = ? and mobiBind = 1);',
		[userName, userName],
		function(err, result) {
			enquer = result[0].user;
			comp = result[0].comp;
			mysql_query('insert into wm_selfenqu (serv, depaPort, destPort,  enquMemo, enquer, enquTime, enquStat, source ) ' +
				'values (?, ?, ?, ?, ?, now(), 0, 1);',
				[serv, depaPort, destPort, enquMemo, enquer],callback);
		});
};

module.exports.getSelfEnqusCount = function( serv, enquer, depaPort, destPort,
	enquTimeFrom, enquTimeTo, enquStat, enquMemo, callback) {
	var param = [];
	var sql = 'select count(1) AS totalRows from wm_selfenqu where 1=1 ';
	if (serv) {
		sql += 'and ta.serv = ? ';
		param.push(serv);
	}
	if (enquer) {
		sql += 'and ta.enquer = ? ';
		param.push(enquer);
	}
	if (depaPort) {
		sql += 'and ta.depaPort = ? ';
		param.push(depaPort);
	}
	if (destPort) {
		sql += 'and ta.destPort = ? ';
		param.push(destPort);
	}
	if (enquTimeFrom) {
		sql += 'and ta.enquTime >= ? ';
		param.push(enquTimeFrom);
	}
	if (enquTimeTo) {
		sql += 'and timestampDiff(DAY, ta.enquTime, ?) >= 0 ';
		param.push(enquTimeTo);
	}
	if (enquStat) {
		sql += 'and ta.enquStat = ? ';
		param.push(enquStat);
	}
	if (enquMemo&&enquMemo!='') {
		enquMemo='%'+enquMemo+'%';
		sql += 'and ta.enquMemo like ? ';
		param.push(enquMemo);
	}
	sql += ';';
	console.log(sql);
	mysql_query(sql, param, callback);
};

module.exports.getSelfEnqus = function(rowCount, pageIndex, userName, user, serv, enquer, depaPort, destPort,
	enquTimeFrom, enquTimeTo, enquStat, enquMemo, callback) {
	console.log('userName=' + userName);
	console.log('pageIndex=' + pageIndex);
	console.log('rowCount=' + rowCount);

	var param = [];
	var sql =
		'select ta.selfenqu, ta.serv, tb.servName, tj.compAlia, ta.enquer, ' +
		'tj.userAcco enquerAcco, tj.name enquerName, ta.enquTime, ta.source, ta.depaPort, concat(tc.portName,\'/\',tc.chsName) depaPortName, ' +
		'ta.destPort, concat(td.portName,\'/\',td.chsName) destPortName, '+
		'IFNULL(tpl.replCount,0) replCount, IFNULL(tpl.Maxbatch,0) Maxbatch, ta.enquStat, ta.enquMemo ' +
		'from wm_selfenqu ta left join wm_serv tb on ta.serv = tb.serv ' +
		'left join wm_port tc on ta.depaPort = tc.port ' +
		'left join wm_port td on ta.destPort = td.port ' +
		'left join (select selfenqu,count(1) replCount, Max(batch) Maxbatch from wm_selfrepl GROUP BY selfenqu) tpl on ta.selfenqu = tpl.selfenqu ' +
		'left join v_user tj on ta.enquer = tj.user ' +
		'where 1=1 ';
	if (serv) {
		sql += 'and ta.serv = ? ';
		param.push(serv);
	}
	if (enquer) {
		sql += 'and ta.enquer = ? ';
		param.push(enquer);
	}
	if (depaPort) {
		sql += 'and ta.depaPort = ? ';
		param.push(depaPort);
	}
	if (destPort) {
		sql += 'and ta.destPort = ? ';
		param.push(destPort);
	}
	if (enquTimeFrom) {
		sql += 'and ta.enquTime >= ? ';
		param.push(enquTimeFrom);
	}
	if (enquTimeTo) {
		sql += 'and timestampDiff(DAY, ta.enquTime, ?) >= 0 ';
		param.push(enquTimeTo);
	}
	if (enquStat && enquStat >= 0) {
		sql += 'and ta.enquStat = ? ';
		param.push(enquStat);
	}
	if (enquMemo&&enquMemo!='') {
		enquMemo='%'+enquMemo+'%';
		sql += 'and ta.enquMemo like ? ';
		param.push(enquMemo);
	}
	sql += 'order by ta.selfenqu desc ';
	if (rowCount && rowCount != 0) {
		sql += 'LIMIT ?, ? ';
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

module.exports.getSelfEnqu = function(selfenqu, callback) {
	console.log('selfenqu=' + selfenqu);
	mysql_query(
		'select ta.selfenqu, ta.serv, tb.servName, tj.compAlia reqcompAlia, tj.compName reqcompName, ta.enquer, ' +
		'tj.userAcco enquerAcco, tj.name enquerName, tj.wxtoken enquerwxtoken, ta.enquTime, ta.depaPort, concat(tc.portName,\'/\',tc.chsName) depaPortName, ' +
		'ta.destPort,concat(td.portName,\'/\',td.chsName) destPortName, IFNULL(ta.enquMemo,\'\') enquMemo, ta.enquStat ' +
		'from wm_selfenqu ta ' +
		'left join wm_serv tb on ta.serv = tb.serv ' +
		'left join wm_port tc on ta.depaPort = tc.port ' +
		'left join wm_port td on ta.destPort = td.port ' +
		'left join v_user tj on ta.enquer = tj.user ' +
		'where ta.selfenqu = ?;', [selfenqu], callback);
};

module.exports.getSelfEnquByuser = function(selfenqu, selfrepl, user, callback) {
	console.log('selfenqu=' + selfenqu);
	mysql_query(
		'select ta.selfenqu, ta.serv, tb.servName, tj.compAlia reqcompAlia, tj.compName reqcompName, ta.enquer, '+
		'tl.groupname, IFNULL(tg.`user`,0) curruser, IFNULL(tg.groupid,0) groupid, IFNULL(tg.groupname,\'\') groupshowname, ' +
		'tj.userAcco enquerAcco, tj.name enquerName, tj.wxtoken enquerwxtoken, ta.enquTime, ta.depaPort, concat(tc.portName,\'/\',tc.chsName) depaPortName, ' +
		'ta.destPort,concat(td.portName,\'/\',td.chsName) destPortName, IFNULL(ta.enquMemo,\'\') enquMemo, ta.enquStat ' +
		'from wm_selfenqu ta ' +
		'left join wm_selfrepl tl on ta.selfenqu = tl.selfenqu and tl.groupEnble=1 AND tl.selfrepl=? ' +
		'left join wm_groupuser tg ON tg.groupid = tl.groupid AND tg.`user`= ? AND IFNULL(tg.groupid,0) >0 '+
		'left join wm_serv tb on ta.serv = tb.serv ' +
		'left join wm_port tc on ta.depaPort = tc.port ' +
		'left join wm_port td on ta.destPort = td.port ' +
		'left join v_user tj on ta.enquer = tj.user ' +
		'where ta.selfenqu = ?;', [selfrepl,user,selfenqu], callback);
};

//详情chat
module.exports.getselfreplchat = function(selfrepl, user, callback) { 
	console.log('selfrepl='+selfrepl);
	console.log('user='+user);
	mysql_query('SELECT ta.selfenqu, tl.selfrepl, tb.servName, td.portName depaPortName, '+
	'te.portName destPortName, ifNull(td.portName, \'\') depaName, ifNull(te.portName, \'\') destName, ' +
	'ta.enquer selfenquuser , tf.`name`, tf.userAcco, tf.compAlia, tf.mobi,  ' +
	'tl.`user` linkuser, ifNull(tl.groupid,0) groupid, ifNull(tl.groupname,\'\') groupname, '+
	'IFNULL(tev.evaluation,0) evaluation, IFNULL(tev.Edit,0) Edit, IFNULL(tev.ServicesResult,0) ServicesResult, IFNULL(tev.PriceResult,0) PriceResult, tev.Remark EvRemark, '+
	'IFNull(tl.createtime,\'\') createtime, IFNull(tl.updatetime,\'\') updatetime, IFNULL(tfol.follow,0) follow, '+
	'case when ta.enquer=? then tl.user when tl.user=? then ta.enquer else 0 end otheruser, '+
	'case when ta.enquer=? then tm.VIPType when tl.user=? then tf.VIPType else 0 end otherVIPType, '+
	'case when ta.enquer=? then tm.compName when tl.user=? then tf.compName else \'\' end otherusercompName, '+
	'case when ta.enquer=? then tm.video when tl.user=? then tf.video else \'\' end otheruservideo, '+
	'case when ta.enquer=? then tm.information when tl.user=? then tf.information else \'\' end otheruserinformation, '+
	'case when ta.enquer=? then tm.advinfo when tl.user=? then tf.advinfo else \'\' end otheruseradvinfo, '+
	'case when ta.enquer=? then tm.mobi when tl.user=? then IFNULL(tf.mobi,\'\') else \'\' end othermobi, '+
	'case when ta.enquer=? then tm.balance when tl.user=? then tf.balance else 0 end otherbalance, '+
	'tv.ISUser, tv.ISEV, tv.ISIM, tv.ISHUser, tv.ISHEV, tv.ISHIM, tin.Message FootMessage, '+
	'CONCAT(tb.servName, \'-\', ifNull(td.portName, \'\'), \'-\', ifNull(te.portName, \'\') ) content ' +
	'FROM wm_selfrepl AS tl ' +
	'LEFT JOIN wm_selfenqu AS ta ON ta.selfenqu = tl.selfenqu ' +
	'LEFT JOIN wm_serv AS tb ON ta.serv = tb.serv ' +
	'LEFT JOIN wm_port AS td ON ta.depaPort = td.`port` '+
	'LEFT JOIN wm_port AS te ON ta.destPort = te.`port` '+
	'LEFT JOIN v_user AS tf ON ta.enquer = tf.`user` '+
	'LEFT JOIN v_user AS tm on tl.user = tm.user ' +
	'LEFT JOIN v_userByB AS tv ON tv.user=? '+
	'LEFT JOIN wm_evaluation tev ON tev.ID = tl.selfrepl AND tev.EType = \'SEN\' '+ 
	'LEFT JOIN wm_follow AS tfol ON tfol.followuser = ? AND (tfol.followeduser=ta.enquer OR tfol.followeduser=tl.user) AND tfol.groupEnble=1 ' +
	'LEFT JOIN wm_interact tin ON tin.Type = \'SENCHATFOOT\' '+
	'WHERE tl.selfrepl = ? LIMIT 1;',
	[user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,selfrepl], callback);
};

//修改状态0(终止)
module.exports.chgStat = function(selfenqu, stat, callback) {
	mysql_query('UPDATE wm_selfenqu SET enquStat = ? WHERE selfenqu = ?;', [selfenqu], callback);
};

//Recommend
module.exports.getselfreplbyselfenqu = function(user, serv, depaPort, destPort, selfenqu, callback) {
	console.log('user='+user);
	console.log('serv='+serv);
	console.log('depaPort='+depaPort);
	console.log('destPort='+destPort);
	console.log('selfenqu='+selfenqu);
	var param = []; 
	var sql = 'call sp_sync_advantage_value(?,?,?,?,?);';
	param.push(user, serv, depaPort, destPort, selfenqu);
	mysql_query(sql, param, callback);
};

module.exports.getuserbybatch =  function(selfenqu, batch, callback) {
	console.log('selfenqu='+selfenqu);
	console.log('batch='+batch);
	var param = []; 
	var sql = 'SELECT ta.selfrepl,ta.user,tc.wxtoken,tc.wshowname, tb.serv, td.servName, tb.enquTime, '+
		'tb.depaPort, concat(te.portName,\'/\',te.chsName) depaPortName, '+
		'tb.destPort,concat(tf.portName,\'/\',tf.chsName) destPortName '+
		'FROM wm_selfrepl ta '+
		'LEFT JOIN wm_selfenqu tb ON ta.selfenqu = tb.selfenqu '+
		'LEFT JOIN wm_user tc ON ta.user = tc.user '+
		'LEFT JOIN wm_serv td ON tb.serv = td.serv '+
		'LEFT JOIN wm_port te ON tb.depaPort = te.port '+
		'LEFT JOIN wm_port tf ON tb.destPort = tf.port '+
		'WHERE ta.selfenqu = ? AND ta.batch =?;';
		param.push(selfenqu,batch);
		mysql_query(sql, param, callback);
};

//修改chat
module.exports.chgselfreplchat = function(selfrepl,groupid,groupname, callback) {
	mysql_query('UPDATE wm_selfrepl SET groupid=?,groupEnble=1,groupname=? WHERE selfrepl = ?;', 
	[groupid,groupname,selfrepl], callback);
};
