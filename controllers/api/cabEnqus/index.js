'use strict';

var fs = require('fs');
var path = require('path');
var userModel = require('../../../models/user.js');
var cabEnquModel = require('../../../models/cabEnqu.js');
var cabDepoModel = require('../../../models/cabDepo.js');

module.exports = function (router) {
  //列表
  router.get('/', function(req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
      if (result) {
        cabDepoModel.overdue(req.query.userName, null, function(err, result){
          cabEnquModel.getcabEnquCount(req.query.userName, req.query.serv, req.query.depaPort, req.query.destPort, req.query.carr,
            req.query.cabSt, function(err, resultCount) {
              if (!err) {
                cabEnquModel.getcabEnqus(req.query.rowCount, req.query.pageIndex, req.query.userName, req.query.serv,
                  req.query.depaPort, req.query.destPort, req.query.carr, req.query.cabSt, function (err, result) {
                    res.end('{\"err\":false,\"errMsg\":\"\",\"totalRows\":' + resultCount[0].totalRows +
                      ',\"rowCount\":' + result.length + ',\"rows\":' + JSON.stringify(result) + '}');
                  });
              }
              else {
                res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
              }
            });
        })
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
      }
    });
  });

  //详情
  router.get('/:cabEnqu/', function(req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
      if (result) {
        cabDepoModel.overdue(req.query.userName, null, function(err, result){
          if(req.query.enqu){
            cabEnquModel.getCabEnquE(req.params.cabEnqu, function(err, result) {
              if (result.length > 0) {
                res.end('{\"err\":false,\"errMsg\":\"\",\"cabEnqu\":' + JSON.stringify(result[0]) + '}');
              }
              else {
                res.end('{\"err\":false,\"errMsg\":\"\",\"cabEnqu\":[]}');
              }
            });
          }
          else {
            cabEnquModel.getCabEnqu(req.params.cabEnqu, function(err, result) {
              if (result.length > 0) {
                res.end('{\"err\":false,\"errMsg\":\"\",\"cabEnqu\":' + JSON.stringify(result[0]) + '}');
              }
              else {
                res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
              }
            });
          }
        });
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
      }
    });
  });

  //新建
  router.post('/', function (req, res) {
    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
      if (result) {
        cabDepoModel.getcabResidual(req.body.userName, null, function(err,resResi){
          var tmp = '';
          var fee = 0;
          if (req.body.curr == 1){
            if (parseFloat(req.body.depo) + parseFloat(req.body.cabFee) <= resResi[0].residual){
              tmp = 1;
            }
          }
          else {
            if (parseFloat(req.body.depo) + parseFloat(req.body.cabFee) <= resResi[0].resiUsd){
              tmp = 1;
            }
          }
          if(tmp){
            if (req.body.provType == 1){
              fee = req.body.cabFee;
            }
            cabEnquModel.newCabEnqu(req.body.enqu, req.body.curr, req.body.depo, fee, req.body.enquTar, req.body.replTar,
              req.body.teamAnge, req.body.provType, req.body.cabServ, req.body.cabProv, req.body.guar, function(err, result) {
                if (result.affectedRows) {
                  cabEnquModel.getCabEnquLite(result.insertId, function(err, resCab){
                    if(req.body.depo > 0){
                      cabEnquModel.addCabDepoDet(resCab[0].enquer, resCab[0].enquComp, resCab[0].cabEnqu, resCab[0].cabRepl, 1, resCab[0].curr,
                        0 - parseFloat(resCab[0].depo), '求舱保函押金');
                    }
                    if(fee > 0){
                      cabEnquModel.addCabDepoDet(resCab[0].enquer, resCab[0].enquComp, resCab[0].cabEnqu, resCab[0].cabRepl, 1, resCab[0].curr,
                        0 - parseFloat(resCab[0].cabFee), '求舱保函内陆费用');
                    }
                  });
                  res.end('{\"err\":false,\"errMsg\":\"\",\"cabEnqu\":' + result.insertId + '}');
                }
                else {
                  res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                }
              });
          }
          else{
            res.end('{\"err\":true,\"errMsg\":\"余额不足。\"}');
          }
        })
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
      }
    });
  });

  //修改
  router.put('/:cabEnqu/', function (req, res) {
    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
      if (result) {
        if (req.body.chgStat){
          if (req.body.stat == 40) {
            cabEnquModel.chgStat40(req.params.cabEnqu, function(err, result) {
              if (result.affectedRows) {
                res.end('{\"err\":false,\"errMsg\":\"\",\"cabEnqu\":' + req.params.cabEnqu + '}');
              }
              else {
                res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
              }
            });
          }
          else {
            cabEnquModel.chgStat(req.params.cabEnqu, req.body.stat, function(err, result) {
              if (result.affectedRows) {
                res.end('{\"err\":false,\"errMsg\":\"\",\"cabEnqu\":' + req.params.cabEnqu + '}');
              }
              else {
                res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
              }
            });
          }
        }
        else {
          cabEnquModel.checkUser(req.body.userName, req.params.cabEnqu, function(err, resMsg) {
            if (resMsg.length > 0) {
              if (resMsg[0].enquer == resMsg[0].user || (resMsg[0].comp == resMsg[0].ucomp && resMsg[0].comp > 0)){
                if (req.body.upFile){
                  var cabFile = path.join(__dirname, '../../../public/cabEnqu/') + req.params.cabEnqu + path.extname(req.files.enquFile.name);
                  fs.rename(req.files.enquFile.path, cabFile, function(err) {
                    cabFile = '/cabEnqu/' + req.params.cabEnqu + path.extname(req.files.enquFile.name);
                    cabEnquModel.cabEnquFile(req.params.cabEnqu, cabFile, function(err, result) {
                      if (result.affectedRows) {
                        res.end('{\"err\":false,\"errMsg\":\"\",\"cabEnqu\":' + req.params.cabEnqu + '}');
                      }
                      else {
                        res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                      }
                    });
                  });
                }
                else if (req.body.chgStat) {
                  if (req.body.stat == 60 || req.body.stat == 50) {
                    var a = '终止';
                    if(req.body.stat == 60){
                      a = '删除'
                    }
                    cabEnquModel.getCabEnquLite(req.params.cabEnqu, function(err, resCab){
                      cabEnquModel.chgStat(req.params.cabEnqu, req.body.stat, function(err, result){
                        cabEnquModel.addCabDepoDet(resCab[0].enquer, resCab[0].enquComp, resCab[0].cabEnqu, resCab[0].cabRepl, 1, resCab[0].curr,
                          parseFloat(resCab[0].depo), '求舱保函'+a+'，押金退还');
                        if (resCab[0].cabFee > 0) {
                          cabEnquModel.addCabDepoDet(resCab[0].enquer, resCab[0].enquComp, resCab[0].cabEnqu, resCab[0].cabRepl, 1, resCab[0].curr,
                            0 - parseFloat(resCab[0].cabFee), '求舱保函'+a+'，内陆费用退还');
                        }
                        cabEnquModel.addCabDepoDetRepl(req.params.cabEnqu, null, 2, parseInt(resCab[0].curr), parseFloat(resCab[0].depo),
                          '供舱保函未中标', function(err, resR){});
                        res.end('{\"err\":false,\"errMsg\":\"\",\"cabEnqu\":' + req.params.cabEnqu + '}');
                      })
                    });
                  }
                  else if (req.body.stat == 40){
                    cabEnquModel.getCabEnquLite(req.params.cabEnqu, function(err, resCab){
                      cabEnquModel.chgStat40(resCab[0].cabRepl, req.params.cabEnqu, function(err, result){
                        if (result.affectedRows) {
                          res.end('{\"err\":false,\"errMsg\":\"\",\"shutTime\":\"' + new Date() + '\",\"cabEnqu\":' + req.params.cabEnqu + '}');
                        }
                        else {
                          res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                        }
                      })
                    });
                  }
                }
                else if (req.body.checkFin) {
                  cabEnquModel.getCabEnquLite(req.params.cabEnqu, function(err, resCab){
                    cabEnquModel.checkFin(req.params.cabEnqu, req.body.enquChkFin, req.body.enquChkFinDet, function(err, result){
                      if (result.affectedRows) {
                        if (resCab[0].replChkFin == 1 && req.body.enquChkFin == 1){
                          cabEnquModel.addCabDepoDet(resCab[0].enquer, resCab[0].enquComp, resCab[0].cabEnqu, resCab[0].cabRepl, 1, resCab[0].curr,
                            parseFloat(resCab[0].depo), '求舱保函完成，押金退还');
                          cabEnquModel.addCabDepoDet(resCab[0].repler, resCab[0].replComp, resCab[0].cabEnqu, resCab[0].cabRepl, 2, resCab[0].curr,
                            parseFloat(resCab[0].depo), '供舱保函完成，押金退还');
                        }
                        res.end('{\"err\":false,\"errMsg\":\"\",\"cabEnqu\":' + req.params.cabEnqu + '}');
                      }
                      else {
                        res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                      }
                    })
                  });
                }
                else if (req.body.isLabe){
                  cabEnquModel.enquCLabe(req.params.cabEnqu, req.body.enquCLabe, function(err, result){
                    if (result.affectedRows) {
                      res.end('{\"err\":false,\"errMsg\":\"\",\"cabEnqu\":' + req.params.cabEnqu + '}');
                    }
                    else {
                      res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                    }
                  })
                }
              }
              else {
                res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
              }
            }
            else {
              res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
            }
          });
        }
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
      }
    });
  });
};

