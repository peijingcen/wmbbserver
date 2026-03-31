'use strict';

var mysql_query = require('../mysql/mysql_query');

module.exports.getsimpCabDispCount = function(simpcabDisp, user, serv, depaPort, destPort, carr, cabSt, resAcco,  callback) {
	var param = [];
	var sql = 'SELECT COUNT(1) AS totalRows FROM wm_simpcabDisp ta ' +
	'WHERE 1=1 AND TIMESTAMPDIFF(SECOND,Now(),ta.expiTime) >= 0 ';   
	if (simpcabDisp && simpcabDisp != '0') {
		sql += ' AND ta.simpcabDisp = ? ';
		param.push(simpcabDisp);
	}
	if (serv && serv != '0') {
		sql += ' AND ta.serv = ? ';
		param.push(serv);
	}
	if (depaPort && depaPort != '0') {
		sql += ' AND ta.depaPort = ? ';
		param.push(depaPort);
	}
	if (destPort && destPort != '0') {
		sql += ' AND ta.destPort = ? ';
		param.push(destPort);
	}
	if (carr && carr != '0') {
		sql += ' AND ta.carr = ? ';
		param.push(carr);
	}
	if (resAcco) {
		sql += ' AND tb.userAcco = ? ';
		param.push(resAcco);
	}
	if (cabSt == '10') { //正常
		sql += 'AND ta.stat = 10 ';
	}
	else if (cabSt == '20'){//展示过期
		sql += 'AND ta.stat = 20 ';
	}
	else if (cabSt == '30'){//履约
		sql += 'AND ta.stat = 30 ';
	}
	else if (cabSt == '40'){//退关
		sql += 'AND ta.stat = 40 ';
	}
	else if (cabSt == '50'){//争议
		sql += 'AND ta.stat = 50 ';
	}
	else if (cabSt == '60'){//展示撤销
		sql += 'AND ta.stat = 60 ';
	}
	sql += ';';
	//console.log(sql);
	mysql_query(sql, param, callback);
}

//列表
module.exports.getsimpCabDisps = function(rowCount, pageIndex, simpcabDisp, user, serv, depaPort, destPort, carr, cabSt, resAcco,  callback) {
	var param = [];
	console.log('serv='+serv);
	console.log('depaPort='+depaPort);
	console.log('destPort='+destPort);
	console.log('carr='+carr);
	console.log('cabSt='+cabSt);
	console.log('resAcco='+resAcco);
	console.log('user='+user);
	var sql = 'SELECT DISTINCT ta.simpcabDisp, ta.KeyFields, ta.IsEv, ta.resUser, tb.comp resComp, tb.compAlia resCompAlia, tc.mobi, ta.carr, tg.carrName, ' +
	'tb.userAcco resAcco, tb.wxtoken reswxtoken, tb.`name` resName, ta.reqUser, tc.comp reqComp, tc.compAlia reqCompAlia, IFNULL(ts.ScanCount,0) ScanCount, ' +
	'tc.userAcco reqAcco, tc.wxtoken reqwxtoken, tc.`name` reqName, ta.serv, td.servName, ta.depaPort, te.portName depaPortName, te.chsName depaChsName, tb.VIPType, tb.balance, ' +
	'ta.destPort, tf.portName destPortName, tf.chsName destChsName, ta.creatTime, ta.expiTime, ta.stat, IF(ta.resUser=?,1,0) self, IF(IFNULL(tu.userfavorite,0)>0,1,0) userfavorite, ' +
	'ta.penalsum, ta.compensation, ta.freight, ta.cabremark, ta.platUseruserAcco, tp.name platUsername, ta.OperuserAcco, tq.name Operusername, tq.email Operuseremail, tq.mobi Operusermobi ' +
	'FROM wm_simpcabDisp ta ' +
	'LEFT JOIN v_user tb ON ta.resUser = tb.`user` ' +
	'LEFT JOIN v_user tc ON ta.reqUser = tc.`user` ' +
	'LEFT JOIN wm_serv td ON ta.serv = td.serv ' +
	'LEFT JOIN wm_port te ON ta.depaPort = te.`port` ' +
	'LEFT JOIN wm_carr tg ON ta.carr = tg.carr ' +
	'LEFT JOIN wm_port tf ON ta.destPort = tf.`port` ' +
	'left join wm_platUser tp on tp.userAcco =  ta.platUseruserAcco ' +
	'left join wm_platUser tq on tq.userAcco =  ta.OperuserAcco ' +
	'LEFT JOIN (select count(1) ScanCount, simpcabDisp FROM wm_simpcabDispScan group by simpcabDisp ) ts ON ts.simpcabDisp=ta.simpcabDisp '+
	'LEFT JOIN (select userfavorite, serv, depa, dest, carr from wm_userfavorite where user = ? AND DATEDIFF(expiDate,NOW()) >=0) tu '+
	' ON (tu.serv = ta.serv OR tu.serv = 0) AND (tu.depa = ta.depaPort OR tu.depa = 0) AND (tu.dest = ta.destPort OR tu.dest = 0) AND (tu.carr = ta.carr OR tu.carr = 0) ' +
	'WHERE 1=1 AND TIMESTAMPDIFF(SECOND,Now(),ta.expiTime) >= 0 ';   
	param.push(user);
	param.push(user);
	if (simpcabDisp && simpcabDisp != '0') {
		sql += ' AND ta.simpcabDisp = ? ';
		param.push(simpcabDisp);
	}
	if (serv && serv != '0') {
		sql += ' AND ta.serv = ? ';
		param.push(serv);
	}
	if (depaPort && depaPort != '0') {
		sql += ' AND ta.depaPort = ? ';
		param.push(depaPort);
	}
	if (destPort && destPort != '0') {
		sql += ' AND ta.destPort = ? ';
		param.push(destPort);
	}
	if (carr && carr != '0') {
		sql += ' AND ta.carr = ? ';
		param.push(carr);
	}
	if (resAcco) {
		sql += ' AND tb.userAcco = ? ';
		param.push(resAcco);
	}
	if (cabSt == '10') { //正常
		sql += 'AND ta.stat = 10 ';
	}
	else if (cabSt == '20'){//展示过期
		sql += 'AND ta.stat = 20 ';
	}
	else if (cabSt == '30'){//履约
		sql += 'AND ta.stat = 30 ';
	}
	else if (cabSt == '40'){//退关
		sql += 'AND ta.stat = 40 ';
	}
	else if (cabSt == '50'){//争议
		sql += 'AND ta.stat = 50 ';
	}
	else if (cabSt == '60'){//展示撤销
		sql += 'AND ta.stat = 60 ';
	}

	sql += 'ORDER BY  IFNULL(tu.userfavorite,0) DESC, self DESC, ta.simpcabDisp DESC ';
	if (rowCount && rowCount != 0) {
		sql += 'LIMIT ?, ? ';
		if (!pageIndex) {
			pageIndex = 1;
		}
		param.push((pageIndex - 1) * rowCount);
		param.push(parseInt(rowCount));
	}
	sql += ';';
	//console.log(sql);
	mysql_query(sql, param, callback);
};

//详情
module.exports.getsimpcabDisp = function(simpcabDisp, callback) {  
	console.log('simpcabDisp='+simpcabDisp);
	mysql_query('SELECT ta.simpcabDisp, ta.KeyFields, ta.IsEv, ta.stat, ta.serv, td.servName, ta.carr, IFNULL(tg.carrName,\'不限\') carrName, tb.Payment, tb.VIPType, tb.balance, ' +
	'ta.resUser, tb.userAcco resAcco, tb.`name` resName, IFNULL(tb.wshowname,\'\') reswshowname, tb.mobi resmobi, tb.wxtoken reswxtoken, tb.VIPType resVIPType,  tb.comp resComp, tb.compAlia resCompAlia, tb.compName rescompName,  ' +
	'ta.reqUser, tc.userAcco reqAcco, tc.`name` reqName, IFNULL(tc.wshowname,\'\') reqwshowname, tc.mobi reqmobi, tc.wxtoken reqwxtoken, tc.VIPType reqVIPType,  tc.comp reqComp, tc.compAlia reqCompAlia, tc.compName reqcompName, ' +
	'IFNULL(tb.video,\'\') resvideo, IFNULL(tb.uservideo,\'\') resuservideo, tb.invoicecompName resinvoicecompName, tb.invoiceEcompName resinvoiceEcompName, tb.invoiceAdd resinvoiceAdd, tb.invoiceEAdd resinvoiceEAdd, '+ 
	'tb.RMBbank resRMBbank, tb.RMBbankNo resRMBbankNo, tb.USDbank resUSDbank, tb.USDbankNo resUSDbankNo, tb.TaxNo resTaxNo, tb.mailadd resmailadd, tb.IsGtaxpayer resIsGtaxpayer, IFNULL(tb.licestr,\'\') reslicestr, '+ 
	'IFNULL(tc.video,\'\') reqvideo, IFNULL(tc.uservideo,\'\') requservideo, tc.invoicecompName reqinvoicecompName, tc.invoiceEcompName reqinvoiceEcompName, tc.invoiceAdd reqinvoiceAdd, tc.invoiceEAdd reqinvoiceEAdd, '+ 
	'tc.RMBbank reqRMBbank, tc.RMBbankNo reqRMBbankNo, tc.USDbank reqUSDbank, tc.USDbankNo reqUSDbankNo, tc.TaxNo reqTaxNo, tc.mailadd reqmailadd, tc.IsGtaxpayer reqIsGtaxpayer, IFNULL(tc.licestr,\'\') reqlicestr, '+ 
	'ta.depaPort, te.portName depaPortName, te.chsName depaChsName, ta.destPort, tf.portName destPortName, tf.chsName destChsName, tf.line destline, ' +
	'ta.creatTime, ta.expiTime, ta.penalsum, IFNULL(ta.compensation,\'\') compensation, ta.freight, ta.cabremark, ta.selfremark, IFNULL(tsc.ScanCount,0) ScanCount, ' +
	'tx.good resgood, tx.middle resmiddle, tx.bad resbad, tx.times restimes, tx.cabrecetimes resrecetimes, tx.cabPaytimes resPaytimes, tx.resshut resresshut, tx.reqshut resreqshut, '+
	'ty.good reqgood, ty.middle reqmiddle, ty.bad reqbad, ty.times reqtimes, ty.enqurecetimes reqrecetimes, ty.enquPaytimes reqPaytimes, ty.resshut reqresshut, ty.reqshut reqreqshut, '+
	'IFNULL(tp.mobi,\'\') platmobi, ta.OperuserAcco, tq.name Operusername, IFNULL(tq.email,\'\') Operuseremail, IFNULL(tq.mobi,\'\') Operusermobi, '+
	'IFNULL(tchat.platUser,0) ChatplatUser, IFNULL(tchat.email,\'\') Chatemail, IFNULL(tchat.mobi,\'\') Chatmobi, IFNULL(twmbb.platUser,0) WmbbplatUser, IFNULL(twmbb.email,\'\') Wmbbemail, IFNULL(twmbb.mobi,\'\') Wmbbmobi, '+
	'substring(ts.Content,1,1) ScVIPType, substring(ts.Content,2,1) SVIPType, ta.BuyTime ' +
	'FROM wm_simpcabDisp ta '+
	'LEFT JOIN v_user tb ON ta.resUser = tb.`user` ' +
	'LEFT JOIN v_user tc ON ta.reqUser = tc.`user` ' +
	'LEFT JOIN wm_serv td ON ta.serv = td.serv ' +
	'LEFT JOIN wm_port te ON ta.depaPort = te.`port` ' +
	'LEFT JOIN wm_port tf ON ta.destPort = tf.`port` ' +
	'LEFT JOIN wm_carr tg ON ta.carr = tg.carr ' +
	'LEFT JOIN wm_evaluationStat tx ON tx.user = ta.resUser ' +
	'LEFT JOIN wm_evaluationStat ty ON ty.user = ta.reqUser ' +
	'LEFT JOIN wm_platUser tp on tp.userAcco =  ta.platUseruserAcco ' +
	'LEFT JOIN wm_platUser tq on tq.userAcco =  ta.OperuserAcco ' +    
	'LEFT JOIN wm_platUser tchat on tchat.platUser =  tb.BBplatUser ' +
	'LEFT JOIN wm_platUser twmbb on twmbb.platUser =  tb.WmbbplatUser ' +
	'LEFT JOIN wm_SysRemark ts ON code = \'S\' '+
	'LEFT JOIN (select count(1) ScanCount,simpcabDisp FROM wm_simpcabDispScan WHERE simpcabDisp =? ) tsc ON tsc.simpcabDisp=ta.simpcabDisp '+
	'WHERE ta.simpcabDisp = ?', [simpcabDisp,simpcabDisp], callback);
};

//分享
module.exports.getsimpcabDispByKeyFields = function(KeyFields, callback) { 
	mysql_query('SELECT ta.simpcabDisp, ta.KeyFields, ta.IsEv, ta.stat, ta.serv, td.servName, ta.carr, IFNULL(tg.carrName,\'不限\') carrName, tb.VIPType, tb.balance, ' +
	'ta.resUser, tb.userAcco resAcco, tb.`name` resName, IFNULL(tb.wshowname,\'\') reswshowname, tb.mobi resmobi, tb.wxtoken reswxtoken, tb.VIPType resVIPType,  tb.comp resComp, tb.compAlia resCompAlia, tb.compName rescompName,  ' +
	'ta.reqUser, tc.userAcco reqAcco, tc.`name` reqName, IFNULL(tc.wshowname,\'\') reqwshowname, tc.mobi reqmobi, tc.wxtoken reqwxtoken, tc.VIPType reqVIPType,  tc.comp reqComp, tc.compAlia reqCompAlia, tc.compName reqcompName, ' +
	'IFNULL(tb.video,\'\') resvideo, IFNULL(tb.uservideo,\'\') resuservideo, tb.invoicecompName resinvoicecompName, tb.invoiceEcompName resinvoiceEcompName, tb.invoiceAdd resinvoiceAdd, tb.invoiceEAdd resinvoiceEAdd, '+ 
	'tb.RMBbank resRMBbank, tb.RMBbankNo resRMBbankNo, tb.USDbank resUSDbank, tb.USDbankNo resUSDbankNo, tb.TaxNo resTaxNo, tb.mailadd resmailadd, tb.IsGtaxpayer resIsGtaxpayer, IFNULL(tb.licestr,\'\') reslicestr, '+ 
	'IFNULL(tc.video,\'\') reqvideo, IFNULL(tc.uservideo,\'\') requservideo, tc.invoicecompName reqinvoicecompName, tc.invoiceEcompName reqinvoiceEcompName, tc.invoiceAdd reqinvoiceAdd, tc.invoiceEAdd reqinvoiceEAdd, '+ 
	'tc.RMBbank reqRMBbank, tc.RMBbankNo reqRMBbankNo, tc.USDbank reqUSDbank, tc.USDbankNo reqUSDbankNo, tc.TaxNo reqTaxNo, tc.mailadd reqmailadd, tc.IsGtaxpayer reqIsGtaxpayer, IFNULL(tc.licestr,\'\') reqlicestr, '+ 
	'ta.depaPort, te.portName depaPortName, te.chsName depaChsName, ta.destPort, tf.portName destPortName, tf.chsName destChsName, tf.line destline, ' +
	'ta.creatTime, ta.expiTime, ta.penalsum, IFNULL(ta.compensation,\'\') compensation, ta.freight, ta.cabremark, ta.selfremark, IFNULL(tsc.ScanCount,0) ScanCount, ' +
	'tx.good resgood, tx.middle resmiddle, tx.bad resbad, tx.times restimes, tx.cabrecetimes resrecetimes, tx.cabPaytimes resPaytimes, tx.resshut resresshut, tx.reqshut resreqshut, '+
	'ty.good reqgood, ty.middle reqmiddle, ty.bad reqbad, ty.times reqtimes, ty.enqurecetimes reqrecetimes, ty.enquPaytimes reqPaytimes, ty.resshut reqresshut, ty.reqshut reqreqshut, '+
	'IFNULL(tp.mobi,\'\') platmobi, ta.OperuserAcco, tq.name Operusername, IFNULL(tq.email,\'\') Operuseremail, IFNULL(tq.mobi,\'\') Operusermobi, '+
	'IFNULL(tchat.platUser,0) ChatplatUser, IFNULL(tchat.email,\'\') Chatemail, IFNULL(tchat.mobi,\'\') Chatmobi, IFNULL(twmbb.platUser,0) WmbbplatUser, IFNULL(twmbb.email,\'\') Wmbbemail, IFNULL(twmbb.mobi,\'\') Wmbbmobi, '+
	'IFNULL(tvb.balance,0) vbalance, IFNULL(tb.Payment,\'\') Payment, substring(ts.Content,1,1) ScVIPType, substring(ts.Content,2,1) SVIPType, ta.BuyTime ' +
	'FROM wm_simpcabDisp ta '+
	'LEFT JOIN v_user tb ON ta.resUser = tb.`user` ' +
	'LEFT JOIN v_user tc ON ta.reqUser = tc.`user` ' +
	'LEFT JOIN wm_serv td ON ta.serv = td.serv ' +
	'LEFT JOIN wm_port te ON ta.depaPort = te.`port` ' +
	'LEFT JOIN wm_port tf ON ta.destPort = tf.`port` ' +
	'LEFT JOIN wm_carr tg ON ta.carr = tg.carr ' +
	'LEFT JOIN wm_evaluationStat tx ON tx.user = ta.resUser ' +
	'LEFT JOIN wm_evaluationStat ty ON ty.user = ta.reqUser ' +
	'LEFT JOIN wm_platUser tp on tp.userAcco =  ta.platUseruserAcco ' +
	'LEFT JOIN wm_platUser tq on tq.userAcco =  ta.OperuserAcco ' +
	'LEFT JOIN wm_platUser tchat on tchat.platUser =  tb.BBplatUser ' +
	'LEFT JOIN wm_platUser twmbb on twmbb.platUser =  tb.WmbbplatUser ' +
	'LEFT JOIN wm_SysRemark ts ON code = \'S\' '+
	'LEFT JOIN v_balance tvb on ta.resUser = tvb.user AND tvb.curr =1 '+
	'LEFT JOIN (select count(1) ScanCount,simpcabDisp FROM wm_simpcabDispScan GROUP BY simpcabDisp) tsc ON tsc.simpcabDisp=ta.simpcabDisp '+
	'WHERE ta.KeyFields = ?', [KeyFields], callback);
};

module.exports.getsimpcabDispScanList = function (simpcabDisp, callback) {
	mysql_query('SELECT ta.simpcabDispScan, tb.name, tb.compAlia, ta.creatdatetime FROM wm_simpcabDispScan ta '+
	'LEFT JOIN v_user tb ON ta.user = tb.user '+ 
	'WHERE ta.simpcabDisp = ? ',[simpcabDisp], callback);
};

//新建
module.exports.newsimpCabDisp = function(resUser, serv, carr, depaPort, destPort, expiTime, penalsum, compensation, freight, cabremark, selfremark, OperuserAcco, callback) {
	mysql_query('INSERT INTO wm_simpcabDisp (KeyFields,stat, resUser, reqUser, serv, carr, depaPort, destPort, expiTime, penalsum, compensation, freight, cabremark, selfremark, creatTime, IsEv, OperuserAcco ) VALUES ' +
	'(UUID(),0, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), -1, ? );' ,
	[resUser,  serv, carr, depaPort, destPort, expiTime, penalsum, compensation, freight, cabremark, selfremark, OperuserAcco], callback);
};

//新建
module.exports.newsimpCabDispScan = function(simpcabDisp, user,  callback) {
	mysql_query('INSERT INTO wm_simpcabDispScan (simpcabDisp, user, creatdatetime ) ' +
	'SELECT ?, ?, NOW() FROM wm_simpcabDisp WHERE simpcabDisp =? AND resUser <> ?;' ,
	[simpcabDisp, user, simpcabDisp, user], callback);
};

//购买
module.exports.buysimpCabDisp = function(simpcabDisp, reqUser, callback) {
	mysql_query('UPDATE wm_simpcabDisp SET stat = 10, reqUser = ?, BuyTime = NOW() WHERE simpcabDisp = ? AND reqUser = 0;', [reqUser, simpcabDisp], callback);
};

//发送微信时数据获取
module.exports.getcabDispWeixin = function(cabDisp, callback){
	mysql_query('SELECT ta.cabDisp, ta.resUser,tb.`name` resName, ta.reqUser, tb.userAcco resAcco, '+
  	'tc.compAlia resCompAlia, tc.compName rescompName, ' +
    'td.`name` reqName, td.userAcco reqAcco, te.compAlia reqCompAlia, te.compName reqcompName, ta.curr, ' +
    'case when ta.curr=1 then \'人民币\' when ta.curr=2 then  \'美元\' end currName, ta.depo, ta.stat, '+
    'expiTime FROM wm_cabDisp ta ' +
    'LEFT JOIN wm_user tb ON ta.resUser = tb.`user` LEFT JOIN wm_comp tc ON tb.comp = tc.comp ' +
    'LEFT JOIN wm_user td ON ta.reqUser = td.`user` LEFT JOIN wm_comp te ON td.comp = te.comp ' +
    'WHERE ta.cabDisp = ?', [cabDisp], callback);
};

//修改状态60(撤销)
module.exports.chgStat60 = function(simpcabDisp, callback) {
	mysql_query('SELECT reqUser FROM wm_simpcabDisp WHERE simpcabDisp = ?;', [simpcabDisp], function (err, resDet){
		if (resDet[0].reqUser > 0){
			callback(1, '该舱位已被购买，不可撤销。')
		}
		else {
			mysql_query('UPDATE wm_simpcabDisp SET stat = 60 WHERE simpcabDisp = ? AND stat = 0 ;', [simpcabDisp], function (err, resDet2){
				if (err){
					callback(1, '撤销失败。')
				}
				else {
					callback(0)
				}
			});
		}
	});
};

//邮件列表
module.exports.getSysEmailLists = function(callback) {
	var param = [];
	var sql = 'SELECT SysEmailList, Email FROM wm_SysEmailList; ';
	mysql_query(sql, param, callback);
};

module.exports.batchexpire = function () {
	mysql_query('update wm_simpcabDisp set stat = 20 where timestampDiff(DAY, expiTime, now()) > 0 and stat = 0;', []);
};

module.exports.newreceiveWeChat = function(Id,user) {
	var param = [];
	var sql = 'INSERT INTO wm_receiveWeChat(Type,ID,user,createdate) VALUES (\'Simp\',?,?,Now());';
	param.push(Id,user);
	mysql_query(sql, param);
};

module.exports.getIsreceive = function(resUser,user,callback) {
	var param = [];
	var sql = 
	'SELECT A.receiveCount,B.StatCount, IFNULL(follow,0) followed FROM '+
	'(SELECT Count(1) receiveCount FROM wm_receiveWeChat WHERE user = ? AND DATEDIFF(createdate,NOW())=0 AND Type=\'Simp\') A '+
	'LEFT JOIN (SELECT substring(Content,15,2)+0 StatCount FROM wm_SysRemark WHERE code= \'S\') B ON 1=1 '+
	'LEFT JOIN (SELECT follow, followuser, followeduser FROM wm_follow WHERE followuser=? AND followeduser=? AND groupEnble=1) C ON 1=1;';
	param.push(user,user,resUser);
	mysql_query(sql, param, callback);
};
