'use strict';

var mysql_query = require('../mysql/mysql_query');

//总行数
module.exports.getrecruitmentCount = function(hiring, hiringName, salary, callback) {
  var param = [];
  var sql = 'SELECT COUNT(recruitment) AS totalRows FROM wm_recruitment WHERE enable=1 AND datediff(Now(),expdatetime)<=0 ';
  if (hiring) {
  	sql += 'AND ta.hiring = ? ';
  	param.push(hiring);
  }
  if (hiringName) {
  	sql += 'AND td.hiringName = ? ';
  	param.push(hiringName);
  }
  if (salary) {
  	sql += 'AND ta.salary = ? ';
  	param.push(salary);
  }
  sql += ';';
  mysql_query(sql, param, callback);
};

//列表
module.exports.getrecruitments = function(user, hiring, hiringName, salary, rowCount, pageIndex, callback) {
	console.log('user='+user);
	var param = [];
	var sql = 'SELECT IF(ta.user=?,1,0) self, ta.recruitment, IFNULL(tl.recruitmentchat,0) recruitmentchat, ta.user hostuser, tb.name hostName, tb.comp hostcomp, tb.compName hostcompName, ta.hiring, td.hiringName, ta.salary, tc.salaryName, ' +
	'ta.num, ta.duti, ta.experience, ta.requirementsinfo, ta.createdatetime, tb.logo, IFNULL(tb.logostr,\'\') hostlogostr, ta.city, IFNULL(tun.unread,0) unread, ' +
	'concat(tg.portName,\'/\',tg.chsName) portAllName, ta.telno, ta.Email, ta.expdatetime, ta.Email, ta.telno, ta.keywords1, ta.keywords2, ta.keywords3, ' +
	'IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, IFNULL(tl.groupid,\'\') groupid, IFNULL(tl.groupname,\'\') groupname '+
	'FROM wm_recruitment ta '+
	'LEFT JOIN wm_recruitmentchat tl on tl.recruitment = ta.recruitment and tl.user=? and tl.groupEnble=1 '+
	'LEFT JOIN (select count(1) unread, ID from wm_chatscan where hadread=0 AND user=? AND EType=\'RC\' group by ID) tun ON tun.ID = tl.recruitmentchat '+
	'LEFT JOIN v_user tb ON ta.user = tb.user '+
	'LEFT JOIN wm_salary tc ON ta.salary = tc.salary '+
	'LEFT JOIN wm_hiring td ON ta.hiring = td.hiring '+
	'LEFT JOIN wm_port tg ON tb.`port` = tg.`port` '+
	'LEFT JOIN (select platUser, userAcco, mobi, email FROM wm_platUser WHERE IsRec=1 Limit 1) tp ON 1=1 '+ // 3是马后台账号
	'WHERE ta.enable=1 AND datediff(Now(),ta.expdatetime)<=0 ';
	param.push(user,user,user);
	if (hiring) {
		sql += 'AND ta.hiring = ? ';
		param.push(hiring);
	}
	if (hiringName) {
		sql += 'AND td.hiringName = ? ';
		param.push(hiringName);
	}
	if (salary) {
		sql += 'AND ta.salary = ? ';
		param.push(salary);
	}
	sql += 'ORDER BY self DESC, IFNULL(tl.updatetime,\'\') DESC, ta.recruitment DESC ';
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

module.exports.getrecruitmentsNulluser= function(hiring, hiringName, salary, rowCount, pageIndex, callback) {
	var param = [];
	var sql = 'SELECT ta.recruitment, ta.user houstuser, tb.name hostName, ta.comp hostcomp, tb.compName hostcompName, ta.hiring, td.hiringName, ta.salary, tc.salaryName, ' +
	'ta.num, ta.duti, ta.experience, ta.requirementsinfo, ta.createdatetime, tb.logo, ta.city, IFNULL(tb.logostr,\'\') hostlogostr, ' +
	'concat(tg.portName,\'/\',tg.chsName) portAllName, ta.telno, ta.Email, ta.expdatetime, ta.Email, ta.telno, ' +
	'ta.keywords1, ta.keywords2, ta.keywords3, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail '+
	'FROM wm_recruitment ta '+
	'LEFT JOIN v_user tb ON ta.user = tb.user '+
	'LEFT JOIN wm_salary tc ON ta.salary = tc.salary '+
	'LEFT JOIN wm_hiring td ON ta.hiring = td.hiring '+
	'LEFT JOIN wm_port tg ON tb.`port` = tg.`port` '+
	'LEFT JOIN (select platUser, userAcco, mobi, email FROM wm_platUser WHERE IsRec=1 Limit 1) tp ON 1=1 '+  // 3是马后台账号
	'WHERE ta.enable=1 AND datediff(Now(),ta.expdatetime)<=0 ';
	if (hiring) {
		sql += 'AND ta.hiring = ? ';
		param.push(hiring);
	}
	if (hiringName) {
		sql += 'AND td.hiringName = ? ';
		param.push(hiringName);
	}
	if (salary) {
		sql += 'AND ta.salary = ? ';
		param.push(salary);
	}
	sql += 'ORDER BY ta.recruitment DESC ';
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
module.exports.getrecruitment = function(recruitment, user, callback) {
	console.log('recruitment='+recruitment);
	console.log('user='+user); 
	mysql_query('SELECT IF(ta.user=?,1,0) self, ta.recruitment, ta.KeyFields, tl.recruitmentchat, ta.user hostuser, tb.name hostName, tb.comp hostcomp, tb.compName hostcompName, '+
	'tb.VIPType hostVIPType, tb.logostr hostlogostr, tb.indu, tu.name hostinduName, tb.video hostvideo, '+
	'ta.hiring, td.hiringName, ta.salary, tc.salaryName, concat(tt.portName,\'/\',tt.chsName) hostportAllName, tt.portName hostportName, tb.information hostinformation, ' +
	'ta.num, ta.duti, ta.experience, ta.requirementsinfo, ta.createdatetime, tb.logo, tl.user recuser, IFNULL(tun.unread,0) unread, ' +
	'concat(tg.portName,\'/\',tg.chsName) portAllName, ta.telno, ta.Email, ta.expdatetime, ta.Email, ta.telno,  IFNULL(tl.IsSend,0) IsSend,' +
	'IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, ifNull(tl.groupid,0) groupid, ifNull(tl.groupname,\'\') groupname, '+
	'ta.keywords1, ta.keywords2, ta.keywords3 '+
	'FROM wm_recruitment ta ' +
	'LEFT JOIN wm_recruitmentchat tl on tl.recruitment = ta.recruitment and tl.user=? AND tl.groupEnble=1 '+
	'LEFT JOIN (select count(1) unread, ID from wm_chatscan where hadread=0 AND user=? AND EType=\'RC\' group by ID) tun ON tun.ID = tl.recruitmentchat '+
	'LEFT JOIN v_user tb ON ta.user = tb.user '+
	'LEFT JOIN wm_indu tu ON tu.indu = tb.indu '+
	'LEFT JOIN wm_port tt ON tt.`port` = tb.`port` '+
	'LEFT JOIN wm_salary tc ON ta.salary = tc.salary '+
	'LEFT JOIN wm_hiring td ON ta.hiring = td.hiring '+
	'LEFT JOIN wm_port tg ON tb.`port` = tg.`port` '+
	'LEFT JOIN (select platUser, userAcco, mobi, email FROM wm_platUser WHERE IsRec=1 Limit 1) tp ON 1=1 '+ 
	'WHERE ta.recruitment= ? LIMIT 1;',
	[user, user, user, recruitment], callback);
};

//详情
module.exports.getrecruitmentByKeyFields = function(KeyFields, callback) {
	console.log('KeyFields='+KeyFields);
	mysql_query('SELECT ta.recruitment, ta.KeyFields, ta.user hostuser, tb.name hostName, tb.comp hostcomp, tb.compName hostcompName, '+
	'tb.VIPType hostVIPType, tb.logostr hostlogostr, tb.indu, tu.name hostinduName, tb.video hostvideo, '+
	'ta.hiring, td.hiringName, ta.salary, tc.salaryName, concat(tt.portName,\'/\',tt.chsName) hostportAllName, tt.portName hostportName, tb.information hostinformation, ' +
	'ta.num, ta.duti, ta.experience, ta.requirementsinfo, ta.createdatetime, tb.logo, IFNULL(tvb.balance,0) vbalance, IFNULL(tb.Payment,\'\') Payment,' +
	'concat(tg.portName,\'/\',tg.chsName) portAllName, ta.telno, ta.Email, ta.expdatetime, ta.Email, ta.telno, ' +
	'IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, ta.keywords1, ta.keywords2, ta.keywords3 '+
	'FROM wm_recruitment ta ' +
	'LEFT JOIN v_user tb ON ta.user = tb.user '+
	'LEFT JOIN wm_indu tu ON tu.indu = tb.indu '+
	'LEFT JOIN wm_port tt ON tt.`port` = tb.`port` '+
	'LEFT JOIN wm_salary tc ON ta.salary = tc.salary '+
	'LEFT JOIN wm_hiring td ON ta.hiring = td.hiring '+
	'LEFT JOIN wm_port tg ON tb.`port` = tg.`port` '+
	'LEFT JOIN v_balance tvb on ta.user = tvb.user AND tvb.curr =1 '+
	'LEFT JOIN (select platUser, userAcco, mobi, email FROM wm_platUser WHERE IsRec=1 Limit 1) tp ON 1=1 '+ 
	'WHERE ta.KeyFields= ? LIMIT 1;',
	[KeyFields], callback);
};

//详情chat
module.exports.getrecruitmentchat = function(recruitmentchat, user, callback) {
	console.log('recruitmentchat='+recruitmentchat);
	mysql_query('SELECT IF(ta.user=?,1,0) self, ta.recruitment, ta.KeyFields, tl.recruitmentchat, ta.user hostuser, tb.name hostName, '+
	'tb.VIPType hostVIPType, tb.logostr hostlogostr, tb.indu, tu.name hostinduName, tb.video hostvideo, concat(tt.portName,\'/\',tt.chsName) hostportAllName, tt.portName hostportName, '+
	'tb.comp hostcomp, tb.compName hostcompName, ta.hiring, td.hiringName, ta.salary, tc.salaryName, ' +
	'ta.num, ta.duti, ta.experience, ta.requirementsinfo, ta.createdatetime, tb.logo, tl.user recuser, IFNULL(tl.IsSend,0) IsSend, ' +
	'concat(tpo.portName,\'/\',tpo.chsName) portAllName, ta.telno, ta.Email, ta.expdatetime, ta.Email, ta.telno, tb.information hostinformation, ' +
	'IFNULL(tl.groupid,0) groupid, IFNULL(tl.groupname,\'\') groupname, IFNULL(tg.groupname,IFNULL(tl.groupname,\'群聊\')) groupshowname, '+
	'tjt.portName recportName, tjc.salaryName recsalaryName, tjd.hiringName rechiringName, tj.bornyear recbornyear, '+
	'tj.education, tj.workingyears, tj.major, tj.Telephone, tj.Gradschool, tj.workexperience, tin.Message FootMessage, '+
	'IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, IFNULL(tw.user,0) platuser '+
	'FROM wm_recruitmentchat tl ' +
	'LEFT JOIN wm_recruitment ta on tl.recruitment = ta.recruitment '+
	'LEFT JOIN v_user tb ON ta.user = tb.user '+
	'LEFT JOIN wm_indu tu ON tu.indu = tb.indu '+
	'LEFT JOIN wm_port tt ON tt.`port` = tb.`port` '+
	'LEFT JOIN wm_salary tc ON ta.salary = tc.salary '+
	'LEFT JOIN wm_hiring td ON ta.hiring = td.hiring '+
	'LEFT JOIN wm_port tpo ON tb.`port` = tpo.`port` '+
	'LEFT JOIN wm_groupuser tg ON tg.groupid = tl.groupid AND tg.`user`= ? AND IFNULL(tg.groupid,0) >0 '+
	'LEFT JOIN (select platUser, userAcco, mobi, email FROM wm_platUser WHERE IsRec=1 Limit 1) tp ON 1=1 '+ 
	'LEFT JOIN wm_user tr ON tr.user = tl.user '+
	'LEFT JOIN wm_jobwant tj ON tj.wxtoken = tr.wxtoken '+
	'LEFT JOIN wm_port tjt ON tjt.`port` = tj.`port` '+
	'LEFT JOIN wm_salary tjc ON tjc.salary = tj.salary '+
	'LEFT JOIN wm_hiring tjd ON tjd.hiring = tj.hiring '+
	'LEFT JOIN wm_user tw ON tw.userAcco = tp.email '+
	'LEFT JOIN wm_interact tin ON tin.Type = \'RECCHATFOOT\' '+
	'WHERE tl.recruitmentchat= ? LIMIT 1;',
	[user, user, recruitmentchat], callback);
};

//公司详情
module.exports.getComp = function (comp, callback) {
	mysql_query('select ta.comp, ta.compName, ta.compAlia, ta.phon, ta.addr, ta.logo, ta.information, ta.retelno, ta.reEmail '+
	' from wm_comp ta ' +
	' where ta.comp = ?;', [comp], callback);
};

//新建
module.exports.newrecruitment = function(user, hiring, salary, num, duti, experience, expdatetime, requirementsinfo, callback) {
	mysql_query('INSERT INTO wm_recruitment (KeyFields, user, hiring, salary, num, duti, experience, expdatetime, requirementsinfo, createdatetime,enable) ' +
	'VALUES (UUID(),?,?,?,?,?,?,?,?,Now(),1);',
	[user, hiring, salary, num, duti, experience, expdatetime, requirementsinfo], callback);
};

//验证存在性
module.exports.existsrecruitmentchat = function(recruitment,user, callback) {
	mysql_query('SELECT 1 FROM wm_recruitmentchat WHERE recruitment=? AND user=? AND groupEnble=1;', [recruitment,user], callback);
};

//新建对话
module.exports.newrecruitmentchat = function(recruitment,user,groupid,groupname,IsSend, callback) {
	mysql_query('INSERT INTO wm_recruitmentchat (recruitment,user,groupid,groupname,IsSend,groupEnble,createtime,updatetime) VALUES (?,?,?,?,?,1,Now(),Now());', [recruitment,user,groupid,groupname,IsSend], callback);
};

module.exports.chgupdateTime = function(recruitmentchat, callback) {
	mysql_query('update wm_recruitmentchat set updateTime = Now() where recruitmentchat=?;',
	[recruitmentchat], callback);
}

module.exports.chgupdateIsSend = function(recruitmentchat, IsSend, callback) {
	mysql_query('update wm_recruitmentchat set IsSend =? where recruitmentchat=?;',
	[IsSend,recruitmentchat], callback);
}

//列表
module.exports.getrecruitmentchats = function(recruitment, user, callback) {
	console.log('recruitment='+recruitment);
	console.log('user='+user);
	var param = [];
	var sql = 'SELECT DISTINCT ta.recruitmentchat, ta.recruitment, ta.`user` recuser, tc.`user` hostuser, '+
	'tb.name `rename`, tb.compAlia recompAlia, tb.wxtoken recwxtoken, ta.createtime, ta.updateTime, IFNULL(ta.IsSend,0) IsSend, '+
	'tjt.portName recportName, tjc.salaryName recsalaryName, tjd.hiringName rechiringName, tj.bornyear recbornyear, tj.sex, '+
	'tj.education, tj.workingyears, tj.major, tj.Telephone, tj.Gradschool, tj.workexperience, '+
	'ta.groupid, ta.groupname, IFNULL(tg.groupname,IFNULL(ta.groupname,\'\')) groupshowname '+
	'FROM wm_recruitmentchat ta '+
	'LEFT JOIN wm_recruitment tc ON ta.recruitment = tc.recruitment '+
	'LEFT JOIN v_user tb ON ta.`user` = tb.`user` '+
	'LEFT JOIN wm_jobwant tj ON tj.wxtoken = tb.wxtoken '+
	'LEFT JOIN wm_port tjt ON tjt.`port` = tj.`port` '+
	'LEFT JOIN wm_salary tjc ON tjc.salary = tj.salary '+
	'LEFT JOIN wm_hiring tjd ON tjd.hiring = tj.hiring '+
	'LEFT JOIN wm_groupuser tg ON ta.groupid = tg.groupid AND tg.`user`= ? AND IFNULL(tg.groupid,0) >0 '+
	'WHERE ta.recruitment=? AND ta.groupEnble=1 '+
	'ORDER BY ta.recruitmentchat DESC;';
	param.push(user,recruitment);
	mysql_query(sql, param, callback);
};

//详情chat
module.exports.getrecruitmentchatByuser = function(recruitment, recruitmentchat, user, callback) { 
	console.log('recruitment='+recruitment);
	console.log('recruitmentchat='+recruitmentchat);
	console.log('user='+user);
	mysql_query('SELECT IF(ta.user=?,1,0) self, ta.recruitment, ta.KeyFields, IFNULL(tl.recruitmentchat,0) recruitmentchat, ta.user hostuser, tb.wxtoken hostwxtoken, tb.wshowname hostwshowname, '+
	'tb.`name` hostName, tb.comp hostcomp, tb.compName hostcompName, tb.compAlia hostcompAlia, tb.video hostvideo, ta.hiring, td.hiringName, ta.salary, tc.salaryName, ' +
	'ta.num, ta.duti, ta.experience, ta.requirementsinfo, ta.createdatetime, tb.logo, tl.user recuser, IFNULL(tl.IsSend,0) IsSend, ' +
	'concat(th.portName,\'/\',th.chsName) portAllName, ta.telno, ta.Email, ta.expdatetime, ta.Email, ta.telno, ' +
	'IFNULL(tl.groupid,\'\') groupid,IFNULL(tl.groupname,\'群聊\') groupname, IFNULL(tg.groupname,\'\') groupshowname, '+
	'IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, IFNULL(tw.user,0) platuser, IFNULL(tg.`user`,0) curruser '+
	'FROM wm_recruitment ta ' +
	'LEFT JOIN wm_recruitmentchat tl on tl.recruitment = ta.recruitment AND tl.groupEnble=1 AND tl.recruitmentchat=? '+
	'LEFT JOIN wm_groupuser tg ON tl.groupid = tg.groupid AND tg.`user`= ? AND IFNULL(tg.groupid,0) >0 '+
	'LEFT JOIN v_user tb ON ta.user = tb.user '+
	'LEFT JOIN wm_salary tc ON ta.salary = tc.salary '+
	'LEFT JOIN wm_hiring td ON ta.hiring = td.hiring '+
	'LEFT JOIN wm_port th ON tb.`port` = th.`port` '+
	//'LEFT JOIN wm_platUser tp ON tb.BBplatUser = tp.platUser '+
	'LEFT JOIN (select platUser, userAcco, mobi, email FROM wm_platUser WHERE IsRec=1 Limit 1) tp ON 1=1 '+ 
	'LEFT JOIN wm_user tw ON tw.userAcco = tp.email '+
	'WHERE ta.recruitment= ? LIMIT 1;',
	[user, recruitmentchat, user, recruitment], callback);
};

