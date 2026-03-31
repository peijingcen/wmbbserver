'use strict';

var mysql_query = require('../mysql/mysql_query');
var weixin = require('./weixin.js');

//新增
module.exports.newoneByone = function (serv, depaPort, destPort, carrLabe, Memo, enquer, repler, callback) {
	mysql_query('insert into wm_oneByone (serv, depaPort, destPort, carrLabe, Memo, enquer, repler, enquTime, updateTime, IsEv ) ' +
	'values (?, ?, ?, ?, ?, ?, ?, now(), now(), -1);',
	[ serv, depaPort, destPort, carrLabe, Memo,  enquer, repler], callback);
};

//总行数
module.exports.getoneByoneCount = function(serv, servOpti, enquer,repler, depaPort, destPort, port,
        enquTimeFrom, enquTimeTo, callback) {
	var param = [];
	var sql = 'SELECT COUNT(oneByone) AS totalRows FROM wm_oneByone ';
	'left join wm_serv tb on ta.serv = tb.serv ' +
	'left join wm_port tc on ta.depaPort = tc.port ' +
	'left join wm_port td on ta.destPort = td.port ' +
	'left join wm_servOpti to on ta.servOpti = to.servOpti ' +
	'left join wm_port tp on ta.port = tp.port ' +
	'left join v_user te on ta.enquer = te.user ' +
	'left join v_user tr on ta.repler = tr.user ' + 
	'left join wm_carr tf on ta.carr = tf.carr ' +
    'where 1 = 1 ';
	if (serv) {
    sql += 'and ta.serv = ? ';
		param.push(serv);
	}
	if (servOpti) {
		sql += 'and ta.servOpti = ? ';
		param.push(servOpti);
	}  
	if (enquer) {
		sql += 'and ta.enquer = ? ';
		param.push(enquer);
	}
	if (repler) {
		sql += 'and ta.repler = ? ';
		param.push(repler);
	}  
	if (depaPort) {
		sql += 'and ta.depaPort = ? ';
		param.push(depaPort);
	}
	if (destPort) {
		sql += 'and ta.destPort = ? ';
		param.push(destPort);
	}
	if (port) {
		sql += 'and ta.port = ? ';
		param.push(port);
	}  
	if (enquTimeFrom) {
		sql += 'and ta.enquTime >= ? ';
		param.push(enquTimeFrom);
	}
	if (enquTimeTo) {
		sql += 'and timestampDiff(DAY, ta.enquTime, ?) >= 0 ';
		param.push(enquTimeTo);
	}   
	sql += ';';
	mysql_query(sql, param, callback);
};

//列表
module.exports.getoneByones = function(rowCount, pageIndex,serv, servOpti, enquer, repler, depaPort, destPort, port,
                                    enquTimeFrom, enquTimeTo, callback) {
	var param = [];
	var sql = 'select ta.oneByone, ta.serv, tb.servName, top.name servOptiName, ta.carrLabe, tb.servType, '+
	'te.comp enquercomp, te.compAlia enquercompAlia, ta.enquer, te.userAcco enquerAcco, te.name enquerName, '+
	'tr.comp replercomp, tr.compAlia replercompAlia, ta.repler, tr.userAcco replerAcco, tr.name replerName, '+
	'ta.depaPort, tc.portName depaPortName, ta.destPort, td.portName destPortName, ta.port, tp.portName PortName, ' +
	'ta.enquTime, ta.Memo from wm_oneByone ta '+
	'left join wm_serv tb on ta.serv = tb.serv ' +
	'left join wm_servOpti top on ta.servOpti = top.servOpti ' +
	'left join wm_port tc on ta.depaPort = tc.port ' +
	'left join wm_port td on ta.destPort = td.port ' +
	'left join wm_port tp on ta.port = tp.port ' +
	'left join v_user te on ta.enquer = te.user ' +
	'left join v_user tr on ta.repler = tr.user ' + 
	'left join wm_carr tf on ta.carr = tf.carr ' +    
    'where 1 = 1 ';
	if (serv) {
		sql += 'and ta.serv = ? ';
		param.push(serv);
	}
	if (servOpti) {
		sql += 'and ta.servOpti = ? ';
		param.push(servOpti);
	}   
	if (enquer) {
		sql += 'and ta.enquer = ? ';
		param.push(enquer);
	}
	if (repler) {
		sql += 'and ta.repler = ? ';
		param.push(repler);
	}  
	if (depaPort) {
		sql += 'and ta.depaPort = ? ';
		param.push(depaPort);
	}
	if (destPort) {
		sql += 'and ta.destPort = ? ';
		param.push(destPort);
	}
	if (port) {
		sql += 'and ta.port = ? ';
		param.push(port);
	}  
	if (enquTimeFrom) {
		sql += 'and ta.enquTime >= ? ';
		param.push(enquTimeFrom);
	}
	if (enquTimeTo) {
		sql += 'and timestampDiff(DAY, ta.enquTime, ?) >= 0 ';
		param.push(enquTimeTo);
	}    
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
module.exports.getoneByone = function(oneByone, user, callback) {
	var param = [];
	var sql = 'select ta.oneByone, ta.serv, tb.servName, ta.servOpti, ti.name servOptiName, ta.enquTime, ta.Memo, tb.servType, '+
	'te.comp enquercomp, te.compAlia enquercompAlia, ta.enquer, te.userAcco enquerAcco, te.name enquerName, '+
	'tr.comp replcomp, tr.compAlia replcompAlia, ta.repler, tr.userAcco replerAcco, tr.name replerName, '+
	'ta.depaPort, tc.portName depaPortName, ta.destPort, td.portName destPortName, ta.carrLabe, IFNULL(tfol.follow,0) follow, ' +
	'ta.platUseruserAcco, tp.name platUsername, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, ' +
	'IFNull(ta.enquTime,\'\') createtime, IFNull(ta.updatetime,\'\') updatetime, IFNULL(ta.groupid,0) groupid, IFNULL(ta.groupname,\'\') groupname, '+
	'case when ta.enquer=? then ta.repler when ta.repler=? then ta.enquer else 0 end otheruser, '+
	'case when ta.enquer=? then tr.VIPType when ta.repler=? then te.VIPType else 0 end otherVIPType, '+
	'case when ta.enquer=? then tr.compName when ta.repler=? then te.compName else 0 end otherusercompName, '+
	'case when ta.enquer=? then tr.video when ta.repler=? then te.video else 0 end otheruservideo, '+
	'case when ta.enquer=? then tr.information when ta.repler=? then te.information else 0 end otheruserinformation, '+
	'case when ta.enquer=? then tr.advinfo when ta.repler=? then te.advinfo else 0 end otheruseradvinfo, '+	
	'case when ta.enquer=? then tr.mobi when ta.repler=? then IFNULL(te.mobi,\'\') else \'\' end othermobi, '+
	'case when ta.enquer=? then tr.balance when ta.repler=? then te.balance else 0 end otherbalance, '+
	'ta.IsEv, ta.groupEnble, IFNULL(tev.evaluation,0) evaluation, IFNULL(tev.Edit,0) Edit, IFNULL(tev.ServicesResult,0) ServicesResult, IFNULL(tev.PriceResult,0) PriceResult, tev.Remark EvRemark '+
	'from wm_oneByone ta '+
	'left join wm_serv tb on ta.serv = tb.serv ' +
	'left join wm_port tc on ta.depaPort = tc.port ' +
	'left join wm_port td on ta.destPort = td.port ' +
	'left join wm_servOpti ti on ta.servOpti = ti.servOpti ' +
	'left join v_user te on ta.enquer = te.user ' +
	'left join v_user tr on ta.repler = tr.user ' + 
	'left join wm_carr tf on ta.carr = tf.carr ' +
	'left join wm_chat tt on ta.oneByone = tt.ID and tt.EType = \'ONE\' '+
	'left join wm_platUser tp on tp.userAcco = ta.platUseruserAcco ' +
	'LEFT JOIN wm_evaluation tev ON tev.ID = ta.oneByone AND tev.Etype = \'ONE\'  '+ 
	'LEFT JOIN wm_follow AS tfol ON tfol.followuser = ? AND (tfol.followeduser=ta.repler OR tfol.followeduser=ta.enquer) AND tfol.groupEnble=1 ' +
	'where ta.oneByone=?;';
	param.push(user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,oneByone);
	mysql_query(sql, param, callback);
};

//详情
module.exports.getoneByoneByuser = function(oneByone, user, callback) {
	var param = [];
	var sql = 'select ta.oneByone, ta.serv, tb.servName, ta.servOpti, ti.name servOptiName, ta.enquTime, ta.Memo, tb.servType, '+
	'te.comp enquercomp, te.compAlia enquercompAlia, ta.enquer, te.userAcco enquerAcco, te.name enquerName, '+
	'tr.comp replcomp, tr.compAlia replcompAlia, ta.repler, tr.userAcco replerAcco, tr.name replerName, '+
	'ta.depaPort, tc.portName depaPortName, ta.destPort, td.portName destPortName, ta.carrLabe, ' +
	'ta.platUseruserAcco, tp.name platUsername, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, ' +
	'IFNull(ta.enquTime,\'\') createtime, IFNull(ta.updatetime,\'\') updatetime, IFNULL(ta.groupid,0) groupid, IFNULL(ta.groupname,\'\') groupname, '+
	'ta.IsEv, IFNULL(tev.evaluation,0) evaluation, IFNULL(tev.Edit,0) Edit, IFNULL(tg.`user`,0) curruser, IFNULL(tg.groupname,\'\') groupshowname, '+
	'IFNULL(tev.ServicesResult,0) ServicesResult, IFNULL(tev.PriceResult,0) PriceResult, tev.Remark EvRemark '+
	'from wm_oneByone ta '+
	'left join wm_serv tb on ta.serv = tb.serv ' +
	'left join wm_port tc on ta.depaPort = tc.port ' +
	'left join wm_port td on ta.destPort = td.port ' +
	'left join wm_servOpti ti on ta.servOpti = ti.servOpti ' +
	'left join v_user te on ta.enquer = te.user ' +
	'left join v_user tr on ta.repler = tr.user ' + 
	'left join wm_carr tf on ta.carr = tf.carr ' +
	'left join wm_chat tt on ta.oneByone = tt.ID and tt.EType = \'ONE\' '+
	'left join wm_platUser tp on tp.userAcco = ta.platUseruserAcco ' +
	'LEFT JOIN wm_evaluation tev ON tev.ID = ta.oneByone AND tev.Etype = \'ONE\'  '+ 
	'LEFT JOIN wm_groupuser tg ON tg.groupid = ta.groupid AND tg.`user`= ? AND IFNULL(tg.groupid,0) >0 '+
	'where ta.oneByone=?;';
	param.push(user, oneByone);
	mysql_query(sql, param, callback);
};


module.exports.chgupdateTime = function(oneByone, lastuser, callback) {
	mysql_query('update wm_oneByone set updateTime = Now(), lastuser=?  where oneByone=?;',
		[lastuser, oneByone], callback);
}
