'use strict';

var mysql_query = require('../mysql/mysql_query');

//验证存在
module.exports.existsUser = function (userAcco, callback) {
	mysql_query('select user,userAcco,name from wm_user where userAcco = ?;', [userAcco], callback);
};

//验证存在
module.exports.chkAdmiUser = function (userAcco, callback) {
	mysql_query('SELECT ta.`user`, ta.comp FROM wm_user ta LEFT JOIN wm_comp tb ON ta.comp = tb.comp ' +
	'WHERE (ta.`user` = tb.admi OR ta.comp = 0) AND (ta.userAcco = ? OR (ta.mobi = ? AND ta.mobiBind = 1));',
	[userAcco, userAcco], callback);
};
 
//创建用户
module.exports.newlUser = function (userAcco, password, indu, wxtoken, name, mobi, posi, YYplatUser, callback) {
	if (wxtoken!=''||wxtoken!=null) {
		mysql_query('update wm_user set wxtoken = null where wxtoken = ? and userAcco <> ? ;', [wxtoken,userAcco]);
	}

	mysql_query('insert into wm_user (KeyFields, userAcco, password, comp, acti, indu, enab, adva, cont, prov, token, tokeLife, ' +
	'freiMngr, lastLogi, enqu, cons,  repl, resp, market, cabDisp, nenq, nenf, nenc, nrpl, nrpf, nrpc, ncon, ncof, ncoc, nrsp, nrsf, ' +
	'nrsc, nawa, paym, cash, wxtoken, name, mobi, posi, IsRecr, IsJob, IsSopt, IsPush, IsExm, IsPre, IsBangdMail, IsSocialpush, regiTime, YYplatUser) ' +
	'values (UUID(), ?, ?, 0, 0, ?, 1, 0, 0, 0, ?, 0, 1, now(), 0, 0, 1, 1, 0, 1, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 1, 1, ?, ?, ?, ?, '+
	'1, 1, 1, 1, 1, 1, 1, 1, now(), ?); ',
	[userAcco, password, indu, '', wxtoken,name, mobi, posi, YYplatUser], callback);
};

//创建公司
module.exports.newComp = function (admi,compName,addr,callback) {
	mysql_query('insert into wm_comp (admi, compName, addr, enab, matcEnqu, matcCons, buy) ' +
	'values ( ?, ?, ?, 0, 0, 1, 1);', [admi,compName,addr],
	function (err, result) {
		mysql_query('update wm_user set comp = ? where user = ? and comp = 0;', [result.insertId, admi],callback);
	});
};

//创建员工
module.exports.newEmployee = function (userAcco, password, name, Ename, comp, posi, Eposi, mobi, phon, fax, mail, addr, callback) {
	mysql_query('insert into wm_user (KeyFields, userAcco, password, name, Ename, comp, acti, enab, adva, cont, prov, token, tokeLife, leav, posi, Eposi, ' +
	'mobi, phon, fax, mail, addr, freiMngr, lastLogi, cons, enqu, repl, resp, market, cabDisp, nenq, nenf, nenc, nrpl, nrpf, nrpc, ncon, ' +
	'ncof, ncoc, nrsp, nrsf, nrsc, nawa, paym, cash, IsRecr, IsJob, IsSopt, IsPush, IsExm, IsPre, IsBangdMail,IsSocialpush, regiTime) ' +
	'values (UUID(), ?, ?, ?, ?, ?, 1, 1, 0, 0, 0, ?, 0, 0, ?, ?, ?, ?, ?, ?, ?, 1, now(), 0, 0, 1, 1, 0, 1, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, ' +
	'0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, now());',
	[userAcco, password, name, Ename, comp, '', posi, Eposi, mobi, phon, fax, mail, addr], callback);
};

//验证公司是否存在
module.exports.existsComp = function (compName, admi, callback) {
	mysql_query('select 1 from wm_comp where compName = ? and admi <> ?;', [compName, admi], callback);
};

//验证公司是否认证
module.exports.existsVIPComp = function (compName,  callback) {
	var sql = '';
	sql = 'select ta.comp, tb.userAcco, ta.compName, tb.mobi, tb.name, ta.addr, '+
	'IFNULL(ta.WmbbplatUser,0) WmbbplatUser, IFNULL(tq.name,\'\') wmbbname, IFNULL(tq.email,\'\') wmbbemail, '+
	'IFNULL(tq.mobi,\'\') wmbbmobi, IFNULL(tq.QRCodestr,\'\') wmbbQRCodestr  from wm_comp ta '+
	'LEFT JOIN wm_VIP tk on ta.comp = tk.comp '+
	'LEFT JOIN wm_user tb on ta.admi = tb.user '+
	'LEFT JOIN wm_platUser tq ON ta.WmbbplatUser = tq.platUser '+
	'where tk.checked = 1 AND tk.memb IN (select max(memb) memb from wm_VIP where checked = 1 GROUP BY comp ) '+
	'AND DATEDIFF(NOW(),tk.startTime) >=0 and DATEDIFF(NOW(),tk.endTime) <=0 AND DATEDIFF(NOW(),tk.endTime) <= 0 '+
	'AND ta.compName = ?;'
	mysql_query(sql, [compName], callback);
};

//修改公司
module.exports.editComp = function (admi, comp, compName, EcompName, compAlia, indu, port, addr, Eaddr, callback) {
	mysql_query('update wm_comp set CompName = ?, EcompName = ?, compAlia = ?, indu = ?, port = ?, addr = ?, Eaddr = ? ' +     //phon = ?, fax = ?,
	'where comp = ? and admi = ?;', [compName, EcompName, compAlia, indu, port, addr, Eaddr, comp, admi],
	callback);
};

//修改公司信息
module.exports.editCompInfo = function (admi, comp, addr, Eaddr, phon, fax, logo, callback) {
	mysql_query('update wm_comp set addr = ?, Eaddr = ?, phon = ?, fax = ?, logo = ? ' +
	'where comp = ? and admi = ?;', [addr, Eaddr, phon, fax, logo, comp, admi],
	callback);
};


//修改用户
module.exports.editUser = function (user, name, Ename, posi, Eposi, phon, mobi, mobiBind, qq, weixin,
                                    mail,  callback) {
	console.log(1111);
	mysql_query('update wm_user set name = ?, Ename = ?, posi = ?, Eposi = ?, phon = ?, ' +                              //compName = ?, compAlia= ?, indu = ?, addr = ?,, port = ?
	' mobi = ?, mobiBind = ?, qq = ?, weixin = ?, mail = ? where user = ?;',
	[name, Ename, posi, Eposi, phon, mobi, parseInt(mobiBind), qq, weixin, mail, user], callback);
};

//修改用户advantagestr
module.exports.editUseradvantagestr = function (user, advantagestr, callback) {
	console.log('advantagestr='+advantagestr);
	mysql_query('update wm_user set advantagestr=? where user = ?;',
	[ advantagestr, user], callback);
};

//修改用户demandstr
module.exports.editUserdemandstr = function (user, demandstr, callback) {
	console.log('demandstr='+demandstr);
	mysql_query('update wm_user set demandstr=? where user = ?;',
	[ demandstr, user], callback);
};

//修改用户部分信息
module.exports.editSUser = function (user, name, posi, mobi, fax, mail, leav, callback) {
	console.log('leav='+leav);
	console.log('fax='+fax);
	console.log('mail='+mail);
	console.log('mobi='+mobi);
	console.log('posi='+posi);
	mysql_query('update wm_user set name=?, posi=?,  mobi=?, fax=?,  mail=?, leav=? where user = ?;',
	[name, posi, mobi, fax, mail, leav, user], callback);
};

//修改Recr
module.exports.editUserRecr = function (user, IsRecr, callback) {
	console.log('IsRecr='+IsRecr);
	mysql_query('update wm_user set IsRecr=? where user = ?;',
	[IsRecr, user], callback);
};

//修改Job
module.exports.editUserJob = function (user, IsJob, callback) {
	console.log('IsJob='+IsJob);
	mysql_query('update wm_user set IsJob=? where user = ?;',
	[IsJob, user], callback);
};

//修改Pre
module.exports.editUserPre = function (user, IsPre, callback) {
	console.log('IsPre='+IsPre);
	mysql_query('update wm_user set IsPre=? where user = ?;',
	[IsPre, user], callback);
};

//修改Sopt
module.exports.editUserSopt = function (user, IsSopt, callback) {
	console.log('IsSopt='+IsSopt);
	mysql_query('update wm_user set IsSopt=? where user = ?;',
	[IsSopt, user], callback);
};

//修改Push
module.exports.editUserPush = function (user, IsPush, callback) {
	console.log('IsPush='+IsPush);
	mysql_query('update wm_user set IsPush=? where user = ?;',
	[IsPush, user], callback);
};

//修改Exm
module.exports.editUserExm = function (user, IsExm, callback) {
	mysql_query('update wm_user set IsExm=? where user = ?;',
	[IsExm, user], callback);
};

//修改‌Socialpush
module.exports.editUserSocialpush = function (user, IsSocialpush, callback) {
	mysql_query('update wm_user set IsSocialpush=? where user = ?;',
	[IsSocialpush, user], callback);
};

//行数
module.exports.getUserCount = function ( user, comp, acco, name, freiMngr, leav, callback) {
	console.log('comp='+comp);
	console.log('leav='+leav);
	var param = [];
	var sql = 'select COUNT(ta.user) AS totalRows, SUM(IF(ta.leav = 1,0,1)) staffNum, SUM(IF(ta.leav = 1,1,0)) leavNum, ta.membNum, '+
	'IFNULL(ta.WmbbplatUser,0) WmbbplatUser, IFNULL(tq.name,\'\') wmbbname, IFNULL(tq.email,\'\') wmbbemail, '+
	'IFNULL(tq.mobi,\'\') wmbbmobi, IFNULL(tq.QRCodestr,\'\') wmbbQRCodestr from v_user ta '+
	'LEFT JOIN wm_platUser tq ON ta.WmbbplatUser = tq.platUser '+
	'where 1 = 1 ';
	if (user&&user>0) {
		sql += 'and ta.user = ? ';
		param.push(user);
	}
	if (comp&&comp>0) {
		sql += 'and ta.comp = ? ';
		param.push(comp);
	}
	if (acco&acco!='') {
		sql += 'and (ta.userAcco = ? or (ta.mobi = ? and ta.mobiBind = 1)) ';
		param.push(acco);
		param.push(acco);
	}
	if (name&&name!='') {
		name = '%' + name + '%';
		sql += 'and (ta.name like ? or ta.userAcco like ?) ';
		param.push(name);
		param.push(name);
	}
	if (freiMngr&&freiMngr>0) {
		sql += 'and ta.freiMngr = ? ';
		param.push(freiMngr);
	}
	if (leav==0||leav==1) {
		sql += 'and IFNULL(ta.leav, 0) = ? ';
		param.push(leav);
	}
	sql += ';';
	console.log(sql);
	mysql_query(sql, param, callback);
};

//列表
module.exports.getUsers = function (UserName, rowCount, pageIndex, user, comp, acco, name, freiMngr, leav, callback) {
	var param = [];

	var sql = 'select ta.user, ta.admi, ta.userAcco, ta.name, ta.Ename, ta.qq, ta.weixin, ta.compName, ta.EcompName,  ' +
		'ta.compAlia, ta.indu, tb.name induName, ta.port, tc.portName, ta.freiMngr, ta.IsBangdMail, ' +
		'ta.addr, ta.Eaddr, ta.posi, ta.Eposi, ta.phon, ta.fax, ta.mobi, ta.mobiBind, ta.mail, ta.enab, ' +
		'ta.invoicecompName, ta.invoiceEcompName, ta.invoiceAdd, ta.invoiceEAdd, '+ 
		'ta.RMBbank, ta.RMBbankNo, ta.USDbank, ta.USDbankNo, ta.TaxNo, ta.mailadd, ta.IsGtaxpayer, '+
		'ta.comp, ta.leav, tk.checked userVip, ta.logo, tk.VIPType, ta.advantagestr, ta.demandstr ' +
		'from v_user ta ' +
		'left join wm_indu tb on ta.indu = tb.indu ' +
		'left join wm_port tc on ta.port = tc.port ' +
		'LEFT JOIN wm_VIP tk on (ta.user = tk.user OR (ta.comp > 0 AND ta.comp = tk.comp)) AND tk.checked = 1 ' +
		'AND tk.memb IN (select max(memb) memb  from wm_VIP GROUP BY comp ) ' +
		'AND DATEDIFF(NOW(),tk.startTime) >=0 and DATEDIFF(NOW(),tk.endTime) <=0 '+
		'AND DATEDIFF(NOW(),tk.endTime) <= 0 ' +
		'where 1=1 ';
	if (user) {
		sql += 'and ta.user = ? ';
		param.push(user);
	}
	if (comp) {
		sql += 'and ta.comp = ? ';
		param.push(comp);
	}
	if (acco) {
		sql += 'and (ta.userAcco = ? or (ta.mobi = ? and ta.mobiBind = 1)) ';
		param.push(acco);
		param.push(acco);
	}
	if (name) {
		name = '%' + name + '%';
		sql += 'and (ta.name like ? or ta.userAcco like ? or ta.compAlia like ? or ta.compName like ?) ';
		param.push(name);
		param.push(name);
		param.push(name);
		param.push(name);
	}
	if (freiMngr) {
		sql += 'and ta.freiMngr = ? ';
		param.push(freiMngr);
	}
	if (leav) {
		sql += 'and IFNULL(ta.leav, 0) = ? ';
		param.push(leav);
	}
	if (rowCount) {
		sql += 'limit ?, ? ';
		param.push((pageIndex - 1) * rowCount);
		param.push(parseInt(rowCount));
	}
	sql += ';';
	mysql_query(sql, param, callback);
};

//用户详情
module.exports.getUser = function (user, leav, callback) { 
	var param = []; 
	var sql = 'select ta.user, ta.admi, ta.admiAcco, ta.userAcco, ta.name, ta.Ename, IFNULL(ta.qq,\'\') qq, ta.weixin, IFNULL(ta.compName,\'\') compName, ta.EcompName, IFNULL(ta.compAlia,\'\') compAlia, ' +
	'ta.indu, IFNULL(tc.Name,\'\') induName, ta.port, IFNULL(te.portName,\'\') portName, te.chsName, ta.comp, ta.leav, ta.checked userVip, IF(ta.VIPType>=0,1,0) isVIP, ta.userVipTime, ta.VIPType, ' +
	'ta.freiMngr, IFNULL(ta.addr,\'\') addr, IFNULL(ta.Eaddr,\'\') Eaddr,  IFNULL(ta.posi,\'\') posi, IFNULL(ta.Eposi,\'\') Eposi, IFNULL(ta.phon,\'\') phon, '+
	'IFNULL(ta.fax,\'\') fax, IFNULL(ta.mobi,\'\') mobi, ta.mobiBind, IFNULL(ta.mail,\'\') mail, ta.enab, ta.advantagestr, ta.demandstr,ta.IsSocialpush, IFNULL(tvb.balance,0) vbalance, IFNULL(ta.Payment,\'\') Payment, ' +
	'ta.nenq, ta.nenf, ta.nenc, ta.nrpl, ta.nrpf, ta.nrpc, ta.ncon, ta.ncof, ta.ncoc, ta.nrsp, IFNULL(ta.balance,0) score, IFNULL(tap.applycount,0) applycount, IFNULL(ta.borndate,\'\') borndate, ' +
	'ta.nrsf, ta.nrsc, ta.nawa, ta.guarPriv, ta.guarPrivTo, ta.maxMarg, ta.maxMargUsd, ta.depositEnab, ta.viewCont, ta.buyCont, ta.school, IFNULL(tch.name,\'\') schoolname, ta.provinces, IFNULL(tpro.province,\'\') provincename, '+
	'ta.pushAdva, ta.pushCont, ta.logo, ta.logostr, ta.licestr, ta.video, ta.uservideo, ta.warn, ta.certNo, ta.information, ta.headlogo, IFNULL(ta.headlogostr,\'\') headlogostr, ta.comurl, IFNULL(ta.sex,\'\') sex, ' +
	'ta.depositEnab, ta.invoicecompName, ta.invoiceEcompName, ta.invoiceAdd, ta.invoiceEAdd, ta.RMBbank, ta.RMBbankNo, ta.USDbank, ta.USDbankNo, ta.TaxNo, ta.mailadd, ta.IsGtaxpayer, '+
	'IFNULL(ta.labe,\'\') labe, IFNULL(ta.xqlabe,\'\') xqlabe, ta.advinfo, ta.information, ta.userQREnable, ta.userQRCodestr, ta.compQREnable, ta.compQRCodestr,'+
	'ta.IsRecr, ta.IsJob, ta.IsSopt, ta.IsExm, ta.IsPush, ta.IsPre, ta.IsBangdMail, ta.CusTimes, ta.balance, IFNULL(tp.mobi,\'\') Recplatmobi, IFNULL(tp.email,\'\') Recplatemail, ' +
	'IFNULL(ta.WmbbplatUser,0) WmbbplatUser, IFNULL(tq.name,\'\') wmbbname, IFNULL(tq.email,\'\') wmbbemail, IFNULL(tq.mobi,\'\') wmbbmobi, IFNULL(tq.QRCodestr,\'\') wmbbQRCodestr '+
	'from v_user ta ' +
	'LEFT join wm_indu tc on ta.indu = tc.indu ' + 
	'LEFT join wm_port te on ta.port = te.port ' +
	'LEFT JOIN wm_school tch on ta.school = tch.school '+
	'LEFT JOIN provinces tpro on ta.provinces = tpro.id '+
	// 'LEFT join wm_platCont th on ta.user = th.user and th.checked = 1 ' +
	// 'AND DATEDIFF(NOW(),th.endTime) <= 0 AND th.contMemb IN (select max(contMemb) contMemb from wm_platCont where checked = 1 GROUP BY user ) '+
	// 'left join (SELECT ta.guarCre, ta.curr, ta.amou - IFNULL(tb.depo,0) residual FROM wm_guarCre ta ' +
	// 'LEFT JOIN (SELECT CNYguarCre,IFNULL(SUM(CNYdepoF),0) as depo FROM wm_guar WHERE stat IN (10, 20, 40) GROUP BY CNYguarCre) tb ON ta.guarCre = tb.CNYguarCre ' +
	// 'WHERE (ta.`user` = ? OR (ta.comp = (SELECT comp FROM wm_user WHERE `user` = ?))) AND DATEDIFF(NOW(),ta.endTime) <= 0 AND ta.curr = 1) t1 on 1=1 ' +
	// 'left join (SELECT ta.guarCre, ta.curr, ta.amou - IFNULL(tb.depo,0) residual FROM wm_guarCre ta ' +
	// 'LEFT JOIN (SELECT USDguarCre,IFNULL(SUM(USDdepoF),0) as depo FROM wm_guar WHERE stat IN (10, 20, 40) GROUP BY USDguarCre) tb ON ta.guarCre = tb.USDguarCre ' +
	// 'WHERE (ta.`user` = ? OR (ta.comp = (SELECT comp FROM wm_user WHERE `user` = ?))) AND DATEDIFF(NOW(),ta.endTime) <= 0 AND ta.curr = 2) t2 on 1=1 ' +
	'LEFT JOIN (select platUser, userAcco, mobi, email FROM wm_platUser WHERE IsRec=1 Limit 1) tp ON 1=1 '+
	'LEFT JOIN wm_platUser tq ON ta.WmbbplatUser = tq.platUser '+
	'LEFT JOIN v_balance tvb on ta.user = tvb.user AND tvb.curr =1 '+
	'LEFT JOIN (SELECT user,count(1) applycount FROM wm_applyjoin where stat=0 and DATEDIFF(NOW(),createdate) <=14 GROUP BY user) tap on ta.user=tap.user '+
	'where ta.user = ? ';
	param.push(user,user,user, user,user, user);
	if (leav&&leav>-1) {
	    sql += 'and IFNULL(ta.leav, 0) = ? ';
	    param.push(leav);
	}
	sql += ';';
	mysql_query(sql, param, callback);
};

module.exports.getUserByKeyFields = function (ByKeyFields, callback) { 
	var param = [];
	var sql = 'select ta.user, ta.KeyFields, ta.admi, ta.admiAcco, ta.userAcco, ta.name, ta.Ename, ta.qq, ta.weixin, ta.compName, ta.EcompName, ta.compAlia, ' +
	'ta.indu, tc.Name induName, ta.port, te.portName, te.chsName, ta.comp, ta.leav, ta.checked userVip, IF(ta.VIPType>=0,1,0) isVIP, ta.userVipTime, ta.VIPType, ' +
	'ta.freiMngr, IFNULL(ta.addr,\'\') addr, IFNULL(ta.Eaddr,\'\') Eaddr,  IFNULL(ta.posi,\'\') posi, IFNULL(ta.Eposi,\'\') Eposi, IFNULL(ta.phon,\'\') phon, '+
	'IFNULL(ta.fax,\'\') fax, IFNULL(ta.mobi,\'\') mobi, ta.mobiBind, IFNULL(ta.mail,\'\') mail, ta.enab, substring(tel.Content,1,1) IsScanTelVIPType, ' +
	'ta.nenq, ta.nenf, ta.nenc, ta.nrpl, ta.nrpf, ta.nrpc, ta.ncon, ta.ncof, ta.ncoc, ta.nrsp, IFNULL(ta.balance,0) score, ta.advantagestr, ta.demandstr, ' +
	'ta.nrsf, ta.nrsc, ta.nawa, ta.guarPriv, ta.guarPrivTo, ta.maxMarg, ta.maxMargUsd, ta.depositEnab, ta.viewCont, ta.buyCont, IFNULL(tvb.balance,0) vbalance, IFNULL(ta.Payment,\'\') Payment, '+
	'ta.pushAdva, ta.pushCont, ta.logo, ta.logostr, ta.licestr, ta.video, ta.uservideo, ta.warn, ta.certNo, ta.information, ta.headlogo, IFNULL(ta.headlogostr,\'\') headlogostr, ta.comurl,  ' +
	'ta.depositEnab, ta.invoicecompName, ta.invoiceEcompName, ta.invoiceAdd, ta.invoiceEAdd, ta.RMBbank, ta.RMBbankNo, ta.USDbank, ta.USDbankNo, ta.TaxNo, ta.mailadd, ta.IsGtaxpayer, '+
	'IFNULL(ta.labe,\'\') labe, IFNULL(ta.xqlabe,\'\') xqlabe, ta.advinfo, ta.information, ta.userQREnable, ta.userQRCodestr, ta.compQREnable, ta.compQRCodestr, '+
	'ta.IsRecr, ta.IsJob, ta.IsSopt, ta.IsExm, ta.IsPush, ta.IsPre, ta.IsBangdMail, ta.CusTimes, ta.balance, IFNULL(tp.mobi,\'\') Recplatmobi, IFNULL(tp.email,\'\') Recplatemail ' +
	'from v_user ta ' +
	'LEFT join wm_indu tc on ta.indu = tc.indu ' +
	'LEFT join wm_port te on ta.port = te.port ' +
	'LEFT JOIN wm_SysRemark tel ON tel.code = \'TEL\' '+
	'LEFT JOIN v_balance tvb on ta.user = tvb.user AND tvb.curr =1 '+
	'LEFT JOIN (select platUser, userAcco, mobi, email FROM wm_platUser WHERE IsRec=1 Limit 1) tp ON 1=1 '+
	'where ta.KeyFields = ? and IFNULL(ta.leav, 0) = 0;';
	param.push(ByKeyFields);
	mysql_query(sql, param, callback);
};

//用户简易详情
module.exports.getSimpUser = function (user, callback) {
	mysql_query('select ta.user, ta.admi, ta.admiAcco, ta.userAcco, ta.name, ta.Ename, ta.qq, ta.weixin, ta.compName, ta.EcompName, ta.compAlia, ' +
	'ta.indu, tc.Name induName, ta.port, te.portName, te.chsName, ta.comp, ta.leav, ta.checked userVip, ta.userVipTime, ta.VIPType, ' +
	'ta.freiMngr, IFNULL(ta.addr,\'\') addr, IFNULL(ta.Eaddr,\'\') Eaddr '+
	'from v_user ta ' +
	'LEFT join wm_indu tc on ta.indu = tc.indu ' +
	'LEFT join wm_port te on ta.port = te.port ' +
	'where ta.user = ?; ', [user], callback);
};


//获取用户ID,wxtoken
module.exports.getUserId = function (userAcco, callback) {
	var sql ='select ta.user,ta.name,ta.compName,ta.userAcco,ta.wxtoken,IFNULL(ta.WmbbplatUser,0) WmbbplatUser, '+
	'IFNULL(tp.name,\'\') wmbbname, IFNULL(tp.email,\'\') wmbbemail, IFNULL(tp.mobi,\'\') wmbbmobi, IFNULL(tp.QRCodestr,\'\') wmbbQRCodestr from v_user ta '+
	'LEFT JOIN wm_platUser tp on ta.WmbbplatUser = tp.platUser '+
	'where ta.userAcco = ? or (ta.mobi = ? and ta.mobiBind = 1);';
	mysql_query(sql, [userAcco, userAcco], callback);
};

//获取用户ID和帮币增加数
module.exports.getUserIdscore = function (userAcco, callback) {
	mysql_query('select M.user,N.score from ' +
	'(select user from wm_user where userAcco = ? or (mobi = ? and mobiBind = 1))M ' +
	'LEFT JOIN (select score from wm_scorestandard where EType = \'LOG\') N ON 1=1;', [userAcco, userAcco], callback);
};

//获取用户权限
module.exports.getUserPriv = function (user, callback) {
	mysql_query('select ifNull(td.admi, 0) admi, ta.adva, ta.cont, ta.prov, ta.paym, ta.cash ' +
	'from wm_user ta ' +
	'left join wm_comp td on ta.comp = td.comp and ta.user = td.admi ' +
	'where ta.user = ?;', [user], callback);
};

//修改用户权限
module.exports.setUserPriv = function (user, comp, name, posi, phon, fax, mail, adva, cont, prov, paym, cash, freiMngr, callback) {
	mysql_query('update wm_user set name = ?, posi = ?, phon = ?, fax = ?, mail = ?,  adva = ?, cont = ?, prov = ?, ' +
	'paym = ?, cash = ?, freiMngr = ? where user = ? and comp = ? and comp > 0;',
	[name, posi, phon, fax, mail, adva, cont, prov, paym, cash, freiMngr, user, comp], callback);
};

//创建激活码
module.exports.sendActiveMail = function (userAcco, actiCode,  callback) {
	mysql_query('update wm_user set actiCode = ? where userAcco = ? and acti = 0;', [actiCode,  userAcco], callback);
};

//激活
module.exports.active = function (userName, actiCode, wxtoken, callback) {
	mysql_query('update wm_user set acti = 1 where userAcco = ? and actiCode = ? and enab = 1;', [userName, actiCode], callback);
};

//初始化密码
module.exports.initPassword = function (userName, password, callback) {
	mysql_query('update wm_user set password = ? where userAcco = ? and password is null;', [password, userName], callback);
};

//忘记密码，创建重置码
module.exports.forgetPassword = function (userName, resCode, callback) {
	mysql_query('update wm_user set resCode = ?, resLife = now() + interval 1 DAY + 0 ' +
	'where userAcco = ? or (mobi = ? and mobiBind = 1);', [resCode, userName, userName], callback);
};

//重置密码
module.exports.resetPassword = function (userName, newPass, resCode, callback) {
	console.log('userName='+userName);
	console.log('newPass='+newPass);
	console.log('resCode='+resCode);
	mysql_query('update wm_user set password = ?,wxtoken=\'\' where (userAcco = ? or (mobi = ? and mobiBind = 1)) ' +
	'and resCode = ? and now() + 0 <= resLife and enab = 1;', [newPass, userName, userName, resCode], callback);
};

//修改密码
module.exports.changePassword = function (userName, oldPass, newPass, callback) {
	mysql_query('update wm_user set password = ?,wxtoken=\'\' where (userAcco = ? or (mobi = ? and mobiBind = 1)) and password = ?;', [
	newPass, userName, userName, oldPass
	], callback);
};

//登录
module.exports.login = function (userName, token, password, callback) {
	mysql_query('update wm_user set token = ?, tokeLife = now() + interval 1 hour + 0, logiOn = now() ' +
    'where (userAcco = ? or (mobi = ? and mobiBind = 1)) and password = ? and acti = 1 and enab = 1;', 
	[token, userName, userName, password], callback);
};

//退出
module.exports.logout = function (userName, callback) {
	mysql_query('update wm_user set token = ?, tokeLife = 0, lastLogi = now() ' +
	'where userAcco = ? or (mobi = ? and mobiBind = 1);', ['', userName, userName], callback);
};

//验证手机绑定
module.exports.checkBind = function (user, mobi, callback) {
	mysql_query('select user from wm_user where mobi = ? and mobiBind = 1 and user <> ?;', [mobi, user], callback);
};

//修改用户信息
module.exports.editUserMsg = function (user, nenq, nenf, nenc, nrpl, nrpf, nrpc, ncon, ncof, ncoc, nrsp, nrsf, nrsc, nawa, callback) {
	mysql_query('update wm_user set nenq = ?, nenf = ?, nenc = ?, nrpl = ?, nrpf = ?, nrpc = ?, ncon = ?, ncof = ?, ncoc = ?, ' +
	'nrsp = ?, nrsf = ?, nrsc = ?, nawa = ? where user = ?;',
	[nenq, nenf, nenc, nrpl, nrpf, nrpc, ncon, ncof, ncoc, nrsp, nrsf, nrsc, nawa, user], callback);
};

//离职
module.exports.leave = function (user, leav, callback) {
	mysql_query('update wm_user set leav = ? where user = ?;', [leav,user], callback);
};



//验证token
module.exports.getToken = function (userName, callback) {
	var sql = 'select ta.token, ta.tokeLife, now() + 0 currTime, ta.`user`, ta.userAcco, ta.comp, IFNULL(ta.`name`,\'\') `name`, IFNULL(ta.posi,\'\') posi, IFNULL(ta.mobi,\'\') mobi, '+
	'IFNULL(ta.headlogostr,\'\') headlogostr, IFNULL(ta.compAlia,\'\') compAlia, if(ta.`user` = ta.admi, 1, 0) isAdmi, IFNULL(ta.WmbbplatUser,0) WmbbplatUser, ta.VIPType, ta.wxtoken ' +
	'from v_user ta where ta.userAcco = ? or (ta.mobi = ? and ta.mobiBind = 1);';
	
	mysql_query(sql,[userName, userName], callback);
};

//更新token
module.exports.relayToken = function (userName, token, callback) {
	mysql_query('update wm_user set tokeLife = now() + interval 1 hour + 0 ' +
	'where (userAcco = ? or (mobi = ? and mobiBind = 1)) and token = ?;', [userName, userName, token], callback);
};

//验证微信登录
module.exports.getwxToken = function (userName, wxtoken, callback) {
	console.log('userName='+userName);
	console.log('wxtoken='+wxtoken); 
	var sql = 'select ta.`user`, ta.userAcco, ta.comp, IFNULL(ta.`name`,\'\') `name`, IFNULL(ta.posi,\'\') posi, IFNULL(ta.headlogostr,\'\') headlogostr, '+
	'IFNULL(tj.sex,\'\') sex, IF(IFNULL(tj.bornyear,0)>0,CONCAT(YEAR(Now())-IFNULL(tj.bornyear,0),\'岁\'),\'\') oldyear, IFNULL(ta.compAlia,\'\') compAlia, if(ta.`user` = ta.admi, 1, 0) isAdmi, ta.VIPType, ta.wxtoken from v_user ta ' +
	'LEFT JOIN wm_jobwant tj ON ta.wxtoken=tj.wxtoken '+
	'where ta.userAcco = ? AND ta.wxtoken = ?;'
	
	mysql_query(sql, [userName, wxtoken], callback);
};

//查找微信openid
module.exports.getwxTokenByuser = function (user, callback) {
	mysql_query('select wxtoken from wm_user ta where user = ?;', [user], callback);
};

//登录验证
module.exports.checkToken = function (userName, token, wxtoken, callback) {
	// console.log('wxtoken='+wxtoken);
	// console.log('userName2='+userName);
	if(token){
		if (userName) {	//web用户验证
			console.log(2);
			module.exports.getToken(userName, function (err, result) {
			console.log('err='+err);
			//console.log('result='+JSON.stringify(result));
			console.log('length='+result.length);
			console.log('token='+token);
			console.log('token='+result[0].token);
			console.log('tokeLife='+result[0].tokeLife);
			console.log('currTime='+result[0].currTime);
			if ((!err) && result.length > 0 && result[0].token == token && result[0].tokeLife >= result[0].currTime) {
				module.exports.relayToken(userName, token, function () {
				});
				callback(true, {user:result[0].user, userName:result[0].userAcco, comp:result[0].comp, wxtoken:result[0].wxtoken, isAdmi:result[0].isAdmi,
					VIPType:result[0].VIPType, name:result[0].name,headlogostr:result[0].headlogostr, compAlia:result[0].compAlia, mobi:result[0].mobi,
					posi:result[0].posi,oldyear:result[0].oldyear, sex:result[0].sex, WmbbplatUser:result[0].WmbbplatUser});
				} else {
					callback(false);
				}
			});
		}
		else {
			callback(false);
		}
	}
	else if (wxtoken){
		//console.log(3);
		if(userName){//微信用户验证\n
			//console.log(4);
			module.exports.getwxToken(userName, wxtoken, function (err, result) {
				//console.log('result='+JSON.stringify(result));
				if ((!err) && result.length > 0) { //oldyear sex
					callback(true, {user:result[0].user, userName:result[0].userAcco, comp:result[0].comp, wxtoken:result[0].wxtoken, isAdmi:result[0].isAdmi, 
					VIPType:result[0].VIPType,name:result[0].name,headlogostr:result[0].headlogostr, compAlia:result[0].compAlia,
					posi:result[0].posi, oldyear:result[0].oldyear, sex:result[0].sex, WmbbplatUser:result[0].WmbbplatUser});
				} else {
					callback(false);
				}
			});
		}
		else {
			callback(false);
		}
	}
	else {
		callback(false);
	}
};

//修改权限
module.exports.getUserSystPriv = function (user, callback) {
	mysql_query('select cons, enqu, repl, resp, market, cabDisp from wm_user where user = ?;', [user], callback);
};

//创建远程登录key
module.exports.newRkey = function (acco, rkey, callback) {
	mysql_query('select user from wm_user where userAcco = ?;', [acco], function(err, result) {
		if (err) {
			callback(err);
		}
		else {
			if (result.length) {
			mysql_query('update wm_user set rkey = ?, rkeyLife = now() + interval 2 hour + 0 ' +
				'where userAcco = ?;', [rkey, acco], callback);
			}
			else {
				mysql_query('insert into wm_user (userAcco, rkey, rkeyLife) values (?, ?, now() + interval 2 hour + 0);', [
					acco, rkey
				], callback);
			}
		}
	});
};

//远程登录
module.exports.rLogin = function (acco, token, rkey, callback) {
	mysql_query('update wm_user set token = ?, tokeLife = now() + interval 1 hour + 0, logiOn = now() ' +
    'where userAcco = ? and rkey = ? and rkeyLife >= now() + 0;', 
	[token, acco, rkey], callback);
};

//验证微信是否绑定
module.exports.getwxBind = function (wxtoken, callback) {
	console.log('wxtoken='+wxtoken);
	mysql_query('select ta.`user`, ta.admi, ta.userAcco, ta.wxtoken, ta.comp, ta.name, ta.compAlia, ta.compName, ta.licestr, ta.ExmNum, '+ 
	'IFNULL(ta.addr,\'\') addr,IFNULL(ta.mobi,\'\') mobi, ta.invoicecompName, ta.invoiceEcompName, ta.invoiceAdd, ta.invoiceEAdd, '+
	'ta.RMBbank, ta.RMBbankNo, ta.USDbank, ta.USDbankNo, ta.TaxNo, ta.mailadd, ta.IsGtaxpayer, ta.VIPType, ta.video, ta.qq, ta.mail, ta.posi,'+
	'if(ta.`user` = ta.admi, 1, 0) isAdmi,ta.buyCont, IFNULL(ta.balance,0) score, IFNULL(tm.balance,0) residual, IFNULL(tn.balance,0) resiUsd, ta.port, IFNULL(te.portName,\'\') portName,'+
	'tp.userAcco OperuserAcco, CONCAT(tp.posi,\'-\',tp.name) OperuserName, IFNULL(tp.email,\'\') Operuseremail, IFNULL(tp.mobi,\'\') Operusermobi, ta.indu, IFNULL(ti.Name,\'\') induName, '+
	'IF(ta.enqu=1 or ta.matchEnqu =1,1,0) enqu, ta.repl, ta.cons, ta.resp, ta.market, ta.cabDisp, IFNULL(twx.BindCount,0) BindCount, '+
	'substring(tr.Content,2*tc.VIPType-1,2)+0 PrCount, substring(texm.Content,1,1)+0 ExmVIPType, substring(twar.Content,1,1)+0 WARVIPType,'+
	'ta.labe, ta.xqlabe, ta.information, ta.advinfo, tl.Content ChatContent, ta.compQREnable, ta.compQRCodestr, IFNULL(ta.advantagestr,\'\') advantagestr, IFNULL(ta.demandstr,\'\') demandstr, ' +
	'IF( substring(texm.Content,1,1)-tc.VIPType>=0,1,0) IsExm, IF(substring(tjs.Content,1,1)-tc.VIPType>=0 AND IFNULL(ta.market,0)=0 ,1,0) Ismarket, '+
	'CASE WHEN tc.VIPType=1 THEN IFNULL(SUBSTRING(tsj.Content, 1, 2), 0) + 0 WHEN tc.VIPType=2 THEN IFNULL(SUBSTRING(tsj.Content, 3, 2), 0) + 0 '+
	'WHEN tc.VIPType=3 THEN IFNULL(SUBSTRING(tsj.Content, 5, 2), 0) + 0 WHEN tc.VIPType=4 THEN IFNULL(SUBSTRING(tsj.Content, 7, 2), 0) + 0 '+
	'WHEN tc.VIPType=5 THEN IFNULL(SUBSTRING(tsj.Content, 9, 2), 0) + 0 WHEN tc.VIPType=6 THEN IFNULL(SUBSTRING(tsj.Content, 11, 2), 0) + 0 '+
	'ELSE IFNULL(SUBSTRING(tsj.Content, 13, 2), 0) + 0 END RecommendMaxTimes, '+
	'IFNULL(tch.name,\'\') schoolname, ta.provinces, IFNULL(tpro.province,\'\') provincename,IFNULL(ta.borndate,\'\') borndate,IFNULL(ta.sex,\'\') sex, IFNULL(ta.posi,\'\') posi,'+
	'IF(substring(tel.Content,1,1)-tc.VIPType>=0 OR IFNULL(ta.IsScanTel,0)=1 ,1,0) IsScanTel, substring(tel.Content,1,1) IsScanTelVIPType, ta.UserInfoScanS, ta.UserInfoScanF, ta.CusTimes, ta.userVipTime, '+
	'IFNULL(trec.mobi,\'\') Recplatmobi, IFNULL(trec.email,\'\') Recplatemail, IFNULL(tsys.mobi,\'\') Sysplatmobi, IFNULL(tsys.email,\'\') Sysplatemail, '+
	'IFNULL(tvip.name,\'\') VIPplatName, IFNULL(tvip.mobi,\'\') VIPplatmobi, IFNULL(tvip.email,\'\') VIPplatemail, IFNULL(twmbb.QRCodestr,\'\') wmbbQRCodestr from v_user ta ' +
		'LEFT JOIN wm_VIP AS tc ON (ta.comp = tc.comp OR ta.`user` = tc.`user`)  '+
		'AND DATEDIFF(NOW(),tc.startTime) >= 0 AND DATEDIFF(NOW(),tc.endTime) <= 0 AND tc.checked = 1 '+
		'AND tc.memb IN (select max(memb) memb  from wm_VIP where checked = 1 GROUP BY comp ) '+
	'LEFT join wm_indu ti on ta.indu = ti.indu ' + 
	'LEFT join wm_port te on ta.port = te.port ' +
	'LEFT JOIN wm_school tch on ta.school = tch.school '+
	'LEFT JOIN provinces tpro on ta.provinces = tpro.id '+
	'left join v_balance tm on ta.user = tm.user AND tm.curr =1 '+
	'left join v_balance tn on ta.user = tn.user AND tm.curr =2 '+
	'left join wm_platUser tp ON ta.BBplatUser = tp.platUser '+
	'left join wm_platUser twmbb ON ta.WmbbplatUser = twmbb.platUser '+
	'LEFT JOIN wm_SysRemark tr ON tr.code = \'PR\' '+
	'LEFT JOIN wm_SysRemark texm ON texm.code = \'EXM\' '+
	'LEFT JOIN wm_SysRemark twar ON twar.code = \'WAR\' '+
	'LEFT JOIN wm_SysRemark tl ON tl.code = \'CH\' '+
	'LEFT JOIN wm_SysRemark tjs ON tjs.code = \'JS\' '+
	'LEFT JOIN wm_SysRemark tel ON tel.code = \'TEL\' '+
	'LEFT JOIN wm_SysRemark tsj ON tsj.code = \'SJ\' '+
	'LEFT JOIN (SELECT user, COUNT(1) BindCount FROM wm_wxtoken GROUP BY user) twx ON ta.`user` = twx.`user` ' +
	'LEFT JOIN (select platUser, userAcco, name, mobi, email FROM wm_platUser WHERE IsRec=1 Limit 1) trec ON 1=1 '+
	'LEFT JOIN (select platUser, userAcco, name, mobi, email FROM wm_platUser WHERE IsBBVip=1 Limit 1) tvip ON 1=1 '+
	'LEFT JOIN (select platUser, userAcco, name, mobi, email FROM wm_platUser WHERE platUser=16 Limit 1) tsys ON 1=1 '+
	'where ta.wxtoken = ? and IFNULL(ta.leav, 0) = 0  and IFNULL(ta.acti, 0) = 1;', [wxtoken], callback);
};

//绑定微信
module.exports.bindwx = function (userName, wxtoken, password, callback) {
	mysql_query('update wm_user set wxtoken = ? where (userAcco = ? or (mobi = ? and mobiBind = 1)) and password = ? and ' +
	'acti = 1 and enab = 1;', [wxtoken, userName, userName, password], callback);
};

//解绑微信
module.exports.unbindwx = function (wxtoken, callback) {
	mysql_query('update wm_user set wxtoken = null where wxtoken = ?;', [wxtoken], callback);
};

//解绑微信
module.exports.unbindwxbyuserAcco = function (wxtoken, userAcco, callback) {
	mysql_query('update wm_user set wxtoken = null where wxtoken = ? and userAcco<>?;', [wxtoken,userAcco], callback);
};

//重新绑定
module.exports.newwxtoken = function (user, wxtoken) {
	mysql_query('insert into wm_wxtoken (user, wxtoken, createdate) ' +
	'values (?, ?, now() );',
	[user, wxtoken]);
};

//所有绑定微信openid
module.exports.getwxTokens = function (callback) {
	mysql_query('select user, wxtoken from wm_user ta where wxtoken <> \'\'; ', [], callback);
};

//新建
module.exports.newRech = function(user, billNo, curr, amount, balance, labe, callback) {
	mysql_query('INSERT INTO wm_cabDepoDet (`user`, comp, billNo, cabType, curr, amount, balance, creatTime, labe) '+
	'SELECT `user`, comp, ?, 3, ?, ?, ?, NOW(), ? FROM wm_user WHERE `user` = ?',
	[billNo, curr, amount, balance, labe, user], callback);
};


//获取可以发送列表
module.exports.getuserBy = function(callback) {
	var param = [];
	var sql = '';
	sql = 'select ta.user, ta.wxtoken from v_user ta '+
	'LEFT JOIN wm_SysRemark tb ON tb.code = \'S\' '+
	'LEFT JOIN wm_VIP AS tc ON (ta.comp = tc.comp OR ta.`user` = tc.`user`)  '+
	'AND DATEDIFF(NOW(),tc.startTime) >= 0 AND DATEDIFF(NOW(),tc.endTime) <= 0 AND tc.checked = 1 '+
	'AND tc.memb IN (select max(memb) memb  from wm_VIP where checked = 1 GROUP BY comp ) '+
	'where wxtoken is not null AND tc.VIPType <= substring(tb.Content,1,1) AND tc.VIPType is NOT NULL '+
	'AND indu in (SELECT  tm.indu FROM wm_SysRemark tn '+
	'INNER JOIN wm_indu tm '+
	'where (substring(tn.Content,3,1)=1 AND tm.indu =1) '+
	'OR (substring(tn.Content,4,1)=1 AND tm.indu =2) '+
	'OR (substring(tn.Content,5,1)=1 AND tm.indu =3) '+
	'OR (substring(tn.Content,5,1)=1 AND tm.indu =4) '+
	'OR (substring(tn.Content,7,1)=1 AND tm.indu =5) '+
	'OR (substring(tn.Content,8,1)=1 AND tm.indu =6) '+
	'OR (substring(tn.Content,9,1)=1 AND tm.indu =7) '+
	'OR (substring(tn.Content,10,1)=1 AND tm.indu =8) '+
	'OR (substring(tn.Content,11,1)=1 AND tm.indu =9) '+
	'OR (substring(tn.Content,12,1)=1 AND tm.indu =11) '+
	'OR (substring(tn.Content,13,1)=1 AND tm.indu =12) '+
	'OR (substring(tn.Content,14,1)=1 AND tm.indu =13)); ';
	mysql_query(sql, param, callback);
};

//验证存在
module.exports.expireUser = function (callback) {
	var sql ='select ta.user,ta.userAcco,ta.wxtoken,ta.compName,ta.VIPType,ta.userVipTime,ta.memb, IFNULL(tq.email,\'\') JHemail, IFNULL(tp.name,\'\') wmbbname, IFNULL(tp.email,\'\') wmbbemail,IFNULL(tp.mobi,\'\') wmbbmobi, IFNULL(tp.QRCodestr,\'\') wmbbQRCodestr, '+
	'case when ta.VIPType=1 then \'至尊会员\' when ta.VIPType=2 then \'金牌会员\' when ta.VIPType=3 then \'银牌会员\' when ta.VIPType=4 then \'铜牌会员\' when ta.VIPType=5 then \'外贸初级会员\' when ta.VIPType=6 then \'外贸高级会员\' else \'\' end VIPTypeName from v_user ta '+
	'left join wm_platUser tp ON tp.platUser = ta.WmbbplatUser '+
	'left join wm_platUser tq ON tq.platUser = ta.JHplatUser '+
	'where DATEDIFF(ta.userVipTime, NOW()) in (7,30,60) AND DATEDIFF(NOW(), ta.FinalReminderTime)>0 AND ta.user=ta.admi;';
	mysql_query(sql, [], callback);
};

module.exports.updateFinalReminder = function (memb, callback) {
	mysql_query('update wm_VIP set FinalReminderTime=Now() where memb=?;', [memb], callback);
};

//新增信用金额详情
module.exports.addGuarCre = function(user, comp, bank, ownUser, cont, curr, amou, endTime, callback) {
	mysql_query(
		'INSERT INTO wm_guarCre (`user`, comp, bank, ownUser, cont, curr, amou, endTime) values (?, ?, ?, ?, ?, ?, ?, ?);',
		[user, comp, bank, ownUser, cont, curr, amou, endTime], callback);
};

//自动新建
module.exports.newVIPsubmit = function(callback) {
	mysql_query('INSERT INTO wm_VIP (`user`, comp, advaCount, contCount, amount, startTime, endTime, VIPType, creatorTime, checked) '+
	'select ta.admi,ta.comp,0,0,0,NOW(),DATE_ADD(NOW(), INTERVAL 100 YEAR),4,NOW(),0 from wm_comp ta '+
	'LEFT JOIN wm_VIP AS tw ON ta.memb = tw.memb '+
	'LEFT JOIN (select comp,count(1) Acount from wm_VIP where DATEDIFF(startTime,NOW())=0) AS tt ON ta.comp = tt.comp '+
	'where DATEDIFF(tw.endTime,NOW())=0 AND tw.checked=1 AND IFNULL(tt.Acount,0)=0;',
	[], callback);
};

// //重置密码 put ok
// module.exports.resetPassword = function(user, newPass, callback) {
// 	mysql_query('update wm_user set password = ? where user = ?;',
// 	[newPass, user], callback);
// };

//申请加入
module.exports.newapplyjoin = function (user, comp, callback) {
	mysql_query('insert into wm_applyjoin (user, comp, stat, createdate) ' +
	'values (?, ?, 0, now());',
	[user, comp],callback);
};

//同意或拒绝
module.exports.updateapplyjoin = function (user, applyjoin, stat, comp, callback) {
	console.log('stat='+stat);
	console.log('comp='+comp);
	console.log('applyjoin='+applyjoin);
	mysql_query('update wm_applyjoin set stat=?, updatetime=Now() where applyjoin=?;', [stat,applyjoin], 
		function(err, result) {
			if (err) {
				callback(err);
			} else {
				if (stat==1) {
					//mysql_query('update wm_applyjoin set stat = -1 where user=? and applyjoin<>?;',[user,applyjoin]);
					mysql_query('update wm_user set comp = ? where user=?;',[comp,user],callback);
				} else {
					callback(err);
				}
			}
		}
	);
};

//获取申请用户
module.exports.getapplyjoinuserscount = function (comp, callback) {
	mysql_query('select count(1) as applycount ' +
	'from wm_applyjoin ta ' +
	'where ta.stat=0 and ta.comp = ? and DATEDIFF(NOW(),ta.createdate)<14;', [comp], callback);
};

//获取申请用户
module.exports.getapplyjoinusers = function (comp, callback) {
	mysql_query('select ta.applyjoin, ta.user, ts.userAcco, ts.name, ts.mobi, ts.posi, ts.wxtoken, -1 leav, -1 enab ' +
	'from wm_applyjoin ta ' +
	'left join wm_user ts on ta.user = ts.user ' +
	'where ta.stat=0 and ta.comp = ? and DATEDIFF(NOW(),ta.createdate)<14;', [comp], callback);
};


//获取申请用户
module.exports.getapplyjoin = function (applyjoin, callback) {
	mysql_query('select ta.applyjoin, ta.user applyuser, ta.comp joincomp, ts.userAcco applyuserAcco, '+
	'ts.name applyname, ts.mobi applymobi, IFNULL(ts.posi,\'\') applyposi, ts.wxtoken applywxtoken, ta.createdate, '+
	'tc.compName joincompName, td.userAcco joinadmiuserAcco, td.name joinadminame, td.wxtoken joinwxtoken, '+
	'IFNULL(tc.WmbbplatUser,0) WmbbplatUser, IFNULL(tq.name,\'\') wmbbname, IFNULL(tq.email,\'\') wmbbemail, '+
	'IFNULL(tq.mobi,\'\') wmbbmobi, IFNULL(tq.QRCodestr,\'\') wmbbQRCodestr	'+
	'from wm_applyjoin ta ' +
	'left join wm_user ts on ta.user = ts.user ' +
	'left join wm_comp tc on ta.comp = tc.comp ' +
	'left join wm_user td on tc.admi = td.user ' +
	'left join wm_platUser tq ON tc.WmbbplatUser = tq.platUser '+
	'where ta.applyjoin = ?;', [applyjoin], callback);
};

//修改社交信息
module.exports.EditUserSJ = function (user, borndate, sex, school, provinces, callback) {
	mysql_query('update wm_user set borndate=?,sex=?,school=?,provinces=? where user = ?;', [borndate, sex, school, provinces,user], callback);
};

//员工数量
module.exports.getmembNum = function(comp, callback) {
	mysql_query(
		'select ta.comp, IFNULL(ta.membNum,0) membNum, IFNULL(tb.membcount,0) membcount, IF(IFNULL(tc.VIPType,100) <=4,1,0)  ISVIPType from v_user ta  ' +
		'INNER JOIN (select comp, count(1) membcount from wm_user where comp = ? and IFNULL(leav,0)=0 GROUP BY comp) tb on ta.comp = tb.comp ' +
		'LEFT JOIN wm_VIP tc ON ta.comp = tc.comp AND DATEDIFF(NOW(),tc.startTime) >= 0 AND DATEDIFF(NOW(),tc.endTime) <= 0 AND tc.checked = 1 AND tc.memb IN (select max(memb) memb from wm_VIP where checked = 1 GROUP BY comp ) ' +
		'where ta.comp = ?;', [comp, comp], callback);
};
